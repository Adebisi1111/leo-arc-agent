import { createWalletClient, http, parseAbi, publicActions } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import fs from "fs";

const RPC = "https://rpc.mainnet.chain.robinhood.com";
const env = fs.readFileSync(".env.rh", "utf8");
const PK = env.match(/RH_WALLET_PK=(0x[0-9a-f]+)/)[1];
const ADDR = env.match(/RH_WALLET_ADDRESS=(0x[0-9a-fA-F]+)/)[1];
const TOKEN = "0x66E10c38A0e3B3884A8b20fae22f64e28BFaFFE0";

const account = privateKeyToAccount(PK);
const client = createWalletClient({ account, transport: http(RPC) }).extend(publicActions);

const abi = parseAbi(["function mintSeaDrop(address nftContract, address recipient, uint256 quantity) payable"]);

// "1 cent" at your rate (0.0015 ETH = $3 => 1 ETH ~ $2000 => 1 cent ~ 0.000005 ETH)
const ONE_CENT = 5n * 10n ** 12n; // 0.000005 ETH
const QTY = 3n;
const value = ONE_CENT * QTY;

console.log("Minting", QTY.toString(), "x from", ADDR, "value(wei):", value.toString());
try {
  const tx = await client.writeContract({
    address: TOKEN,
    abi,
    functionName: "mintSeaDrop",
    args: [TOKEN, ADDR, QTY],
    value,
  });
  console.log("MINT TX SENT:", tx);
} catch (e) {
  console.log("MINT FAILED:", e.shortMessage || e.message);
}
