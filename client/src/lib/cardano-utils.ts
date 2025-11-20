import { bech32 } from 'bech32';

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

function decodeCBOR(bytes: Uint8Array): Uint8Array {
  let index = 0;
  
  const readByte = (): number => {
    if (index >= bytes.length) {
      throw new Error('Unexpected end of CBOR data');
    }
    return bytes[index++];
  };
  
  const readLength = (additionalInfo: number): number => {
    if (additionalInfo < 24) {
      return additionalInfo;
    } else if (additionalInfo === 24) {
      return readByte();
    } else if (additionalInfo === 25) {
      return (readByte() << 8) | readByte();
    } else if (additionalInfo === 26) {
      return (readByte() << 24) | (readByte() << 16) | (readByte() << 8) | readByte();
    }
    throw new Error('Unsupported CBOR length encoding');
  };
  
  const firstByte = readByte();
  const majorType = firstByte >> 5;
  const additionalInfo = firstByte & 0x1f;
  
  if (majorType === 2) {
    const length = readLength(additionalInfo);
    const result = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
      result[i] = readByte();
    }
    return result;
  }
  
  throw new Error(`Unexpected CBOR major type: ${majorType}`);
}

function convertBits(data: Uint8Array, fromBits: number, toBits: number, pad: boolean): number[] | null {
  let acc = 0;
  let bits = 0;
  const result: number[] = [];
  const maxv = (1 << toBits) - 1;

  for (let i = 0; i < data.length; i++) {
    const value = data[i];
    if (value < 0 || value >> fromBits !== 0) {
      return null;
    }
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      result.push((acc >> bits) & maxv);
    }
  }

  if (pad) {
    if (bits > 0) {
      result.push((acc << (toBits - bits)) & maxv);
    }
  } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv)) {
    return null;
  }

  return result;
}

export async function hexAddressToBech32(hexAddress: string): Promise<string> {
  try {
    // Check if already in bech32 format
    if (hexAddress.startsWith('addr') || hexAddress.startsWith('stake')) {
      return hexAddress;
    }
    
    const bytes = hexToBytes(hexAddress);
    let addressBytes: Uint8Array;
    
    // CBOR detection: CBOR-encoded addresses start with major type 2 (byte string)
    // Format: 0x58 (major type 2) followed by length byte (0x39 for 57 bytes, 0x3a for 58, etc.)
    // Common patterns: 5839 (57 bytes), 583a (58 bytes), 583b (59 bytes)
    const isCBOR = bytes.length > 2 && bytes[0] === 0x58 && bytes[1] >= 0x39 && bytes[1] <= 0x3b;
    
    if (isCBOR) {
      // Decode CBOR to extract the actual address bytes
      addressBytes = decodeCBOR(bytes);
    } else {
      // Raw address bytes (Yoroi, Eternl format)
      addressBytes = bytes;
    }
    
    // Validate address length (Shelley addresses are 57-59 bytes)
    if (addressBytes.length < 57 || addressBytes.length > 59) {
      throw new Error(`Invalid address length: ${addressBytes.length} bytes (expected 57-59)`);
    }
    
    // Cardano address header byte: upper 4 bits = address type, lower 4 bits = network id
    // Network ID: 1 = mainnet, other = testnet
    const networkId = addressBytes[0] & 0x0F;
    const addressType = (addressBytes[0] & 0xF0) >> 4;
    
    // Determine HRP based on network and address type
    let hrp: string;
    if (addressType === 0x0E || addressType === 0x0F) {
      // Reward address (stake address)
      hrp = networkId === 1 ? 'stake' : 'stake_test';
    } else {
      // Payment address
      hrp = networkId === 1 ? 'addr' : 'addr_test';
    }
    
    const words = convertBits(addressBytes, 8, 5, true);
    
    if (!words) {
      throw new Error('Failed to convert address bits');
    }
    
    return bech32.encode(hrp, words, 120);
  } catch (error) {
    console.error('Failed to convert address to bech32:', error);
    return hexAddress;
  }
}

export async function convertAddressesToBech32(hexAddresses: string[]): Promise<string[]> {
  const promises = hexAddresses.map(hex => hexAddressToBech32(hex));
  return Promise.all(promises);
}
