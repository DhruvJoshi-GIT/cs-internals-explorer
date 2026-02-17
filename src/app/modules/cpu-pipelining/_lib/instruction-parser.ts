import type { Instruction, Opcode } from "./types";

const VALID_OPCODES = new Set<Opcode>(["ADD", "SUB", "LW", "SW", "BEQ", "NOP"]);

export function parseInstruction(line: string): Instruction | null {
  const trimmed = line.trim().replace(/,/g, " ").replace(/\s+/g, " ");
  if (!trimmed || trimmed.startsWith("#")) return null;

  const parts = trimmed.split(" ");
  const opcode = parts[0].toUpperCase() as Opcode;

  if (!VALID_OPCODES.has(opcode)) return null;

  switch (opcode) {
    case "ADD":
    case "SUB":
      // ADD $rd, $rs, $rt
      return {
        raw: trimmed,
        opcode,
        rd: parts[1]?.replace("$", ""),
        rs: parts[2]?.replace("$", ""),
        rt: parts[3]?.replace("$", ""),
      };

    case "LW":
    case "SW": {
      // LW $rt, offset($rs)  or  LW $rt $rs offset
      const rt = parts[1]?.replace("$", "");
      let rs: string;
      let immediate: number;

      const offsetMatch = parts[2]?.match(/(-?\d+)\((\$?\w+)\)/);
      if (offsetMatch) {
        immediate = parseInt(offsetMatch[1], 10);
        rs = offsetMatch[2].replace("$", "");
      } else {
        rs = parts[2]?.replace("$", "") || "0";
        immediate = parseInt(parts[3] || "0", 10);
      }

      return {
        raw: trimmed,
        opcode,
        rd: opcode === "LW" ? rt : undefined,
        rt,
        rs,
        immediate: isNaN(immediate) ? 0 : immediate,
      };
    }

    case "BEQ":
      // BEQ $rs, $rt, label
      return {
        raw: trimmed,
        opcode,
        rs: parts[1]?.replace("$", ""),
        rt: parts[2]?.replace("$", ""),
        label: parts[3],
      };

    case "NOP":
      return { raw: trimmed, opcode };

    default:
      return null;
  }
}

export function parseProgram(source: string): Instruction[] {
  return source
    .split("\n")
    .map(parseInstruction)
    .filter((inst): inst is Instruction => inst !== null);
}

export function getWriteReg(inst: Instruction): string | null {
  if (inst.opcode === "ADD" || inst.opcode === "SUB" || inst.opcode === "LW") {
    return inst.rd || null;
  }
  return null;
}

export function getReadRegs(inst: Instruction): string[] {
  const regs: string[] = [];
  switch (inst.opcode) {
    case "ADD":
    case "SUB":
      if (inst.rs) regs.push(inst.rs);
      if (inst.rt) regs.push(inst.rt);
      break;
    case "LW":
      if (inst.rs) regs.push(inst.rs);
      break;
    case "SW":
      if (inst.rt) regs.push(inst.rt);
      if (inst.rs) regs.push(inst.rs);
      break;
    case "BEQ":
      if (inst.rs) regs.push(inst.rs);
      if (inst.rt) regs.push(inst.rt);
      break;
  }
  return regs;
}

export const EXAMPLE_PROGRAMS: Record<string, string> = {
  "No Hazards": `ADD $t1, $t2, $t3
SUB $t4, $t5, $t6
ADD $t7, $t8, $t9`,

  "RAW Hazard": `ADD $t1, $t2, $t3
SUB $t4, $t1, $t5
ADD $t6, $t1, $t7`,

  "Load-Use Hazard": `LW $t1, 0($t2)
ADD $t3, $t1, $t4
SUB $t5, $t1, $t6`,

  "Multiple Hazards": `ADD $t1, $t2, $t3
SUB $t4, $t1, $t5
LW $t6, 0($t4)
ADD $t7, $t6, $t1`,
};
