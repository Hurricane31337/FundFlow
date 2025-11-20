import type { Express } from "express";
import { createServer, type Server } from "http";
import axios from "axios";
import cors from "cors";
import { donationRequestSchema } from "@shared/schema";

const SCAVENGER_API_BASE = "https://scavenger.prod.gd.midnighttge.io";

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(cors());

  /**
   * Donation proxy endpoint
   * 
   * Security Note: This endpoint acts as a proxy to the Scavenger API.
   * We do NOT validate the cryptographic signature here because:
   * 
   * 1. The Scavenger API is the authoritative validator with access to
   *    the public keys registered for each address
   * 2. The signature is a CIP-8/30 CBOR structure that can only be created
   *    by the wallet that controls the original_address
   * 3. The Scavenger API will reject any request where the signature doesn't
   *    match the public key registered for the original_address
   * 4. Re-implementing Cardano cryptographic validation would require complex
   *    dependencies and would be redundant with Scavenger's validation
   * 
   * The frontend ensures originalAddress matches the connected wallet address,
   * and the signature is created by that same wallet, but a malicious client
   * could modify these values. Such attempts will be caught and rejected by
   * the Scavenger API's signature validation.
   */
  app.post("/api/donate", async (req, res) => {
    try {
      const validation = donationRequestSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          message: "Invalid request data",
          error: "Bad Request",
          statusCode: 400,
          details: validation.error.errors,
        });
      }

      const { destinationAddress, originalAddress, signature } = validation.data;

      const scavengerUrl = `${SCAVENGER_API_BASE}/donate_to/${encodeURIComponent(destinationAddress)}/${encodeURIComponent(originalAddress)}/${encodeURIComponent(signature)}`;

      console.log('[Donate] Calling Scavenger API:');
      console.log('  Destination:', destinationAddress);
      console.log('  Original:', originalAddress);
      console.log('  Signature length:', signature.length);
      console.log('  Full URL:', scavengerUrl);

      const response = await axios.post(scavengerUrl, {}, {
        headers: {
          'Content-Type': 'application/json',
        },
        validateStatus: (status) => status < 600,
      });

      console.log('[Donate] Response status:', response.status);
      console.log('[Donate] Response data:', JSON.stringify(response.data, null, 2));

      if (response.status >= 400) {
        return res.status(response.status).json(response.data);
      }

      return res.status(200).json(response.data);

    } catch (error: any) {
      console.error("Donation API error:", error);

      if (axios.isAxiosError(error) && error.response) {
        return res.status(error.response.status).json(error.response.data);
      }

      return res.status(500).json({
        message: error.message || "Internal server error",
        error: "Internal Server Error",
        statusCode: 500,
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
