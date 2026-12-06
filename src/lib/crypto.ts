/**
 * Gera hash SHA-256 real no navegador via Web Crypto API.
 * Usado no Passaporte Financeiro para comprovar integridade documental sem expor dados.
 */
export async function generateSHA256(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Gera identificador de transação Solana Devnet para demonstração do registro de integridade.
 */
export function buildDemoSolanaTxId(sha256: string): string {
  return `devnet_tx_${sha256.slice(0, 16)}_${Date.now().toString(36)}`;
}