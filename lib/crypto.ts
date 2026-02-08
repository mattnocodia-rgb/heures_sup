
/**
 * Calculates a SHA-256 hash for a given string.
 */
export const calculateSHA256 = async (data: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Generates the hash for an entry based on its components, the previous hash, and any attachment.
 */
export const generateEntryHash = async (
  id: string,
  createdAtServer: string,
  createdAtClient: string,
  hours: number,
  previousHash: string | null,
  attachmentHash: string = ''
): Promise<string> => {
  const payload = [
    id,
    createdAtServer,
    createdAtClient,
    hours.toFixed(1),
    previousHash || '0000000000000000000000000000000000000000000000000000000000000000',
    attachmentHash
  ].join('|');
  
  return calculateSHA256(payload);
};
