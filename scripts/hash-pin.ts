import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

async function main() {
  let pin = process.argv[2];

  if (!pin) {
    const rl = readline.createInterface({ input, output });
    pin = await rl.question("관리자 PIN을 입력하세요: ");
    rl.close();
  }

  if (!pin || pin.trim().length === 0) {
    console.error("PIN이 비어 있습니다.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(pin, 10);
  console.log(hash);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
