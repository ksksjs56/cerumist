import type { ChainConfig } from "./chains";
import { fetchBytecode } from "./rpc";
import { normalizeAddr } from "./utils";

export interface RiskReport {
  level: "ok" | "warn" | "block";
  messages: string[];
}

export async function analyzeAddress(
  chain: ChainConfig,
  to: string,
  from: string
): Promise<RiskReport> {
  const messages: string[] = [];
  let level: RiskReport["level"] = "ok";

  try {
    normalizeAddr(to);
  } catch {
    return { level: "block", messages: ["收款地址校验失败，请检查格式与校验位"] };
  }

  if (to.toLowerCase() === from.toLowerCase()) {
    return { level: "block", messages: ["不能向自己的地址转账"] };
  }

  if (/^0x0{40}$/i.test(to)) {
    return { level: "block", messages: ["零地址不可作为收款方"] };
  }

  try {
    const code = await fetchBytecode(chain, to);
    if (code && code !== "0x" && code.length > 4) {
      messages.push("目标为合约地址，请确认并非误填");
      level = "warn";
    }
  } catch {
    messages.push("无法检测合约状态，请人工核对地址");
    level = "warn";
  }

  return { level, messages };
}
