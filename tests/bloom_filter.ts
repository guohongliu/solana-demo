import * as anchor from "@coral-xyz/anchor";
import { expect } from "chai";
import * as fs from "fs";
import BN from "bn.js";

describe("bloom_filter", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const idlString = fs.readFileSync("./target/idl/bloom_filter.json", "utf8");
  const idl = JSON.parse(idlString);
  const program = new anchor.Program(idl, (anchor.getProvider() as anchor.AnchorProvider));

  const provider = anchor.getProvider();
  const user = (provider as anchor.AnchorProvider).wallet;

  // 派生 PDA
  const filterName = "test-filter-" + Math.random().toString(36).substring(7);
  const [filterAddress] = anchor.web3.PublicKey.findProgramAddressSync(
    [
      Buffer.from("bloom_filter"),
      user.publicKey.toBuffer(),
      Buffer.from(filterName),
    ],
    program.programId
  );

  it("初始化布隆过滤器", async () => {
    const size = 100;
    const numHashes = 3;

    await program.methods
      .initialize({
        name: filterName,
        size: new BN(size),
        numHashes: new BN(numHashes),
      })
      .accounts({
        user: user.publicKey,
        filter: filterAddress,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const account = await program.account.bloomFilter.fetch(filterAddress);
    expect(account.name).to.equal(filterName);
    expect(account.m).to.equal(size);
    expect(account.k).to.equal(numHashes);
    expect(account.n).to.equal(0);
  });

  it("添加元素并验证存在", async () => {
    const item = "solana";

    await program.methods
      .add(item)
      .accounts({
        user: user.publicKey,
        filter: filterAddress,
      })
      .rpc();

    const account = await program.account.bloomFilter.fetch(filterAddress);
    expect(account.n).to.equal(1);
    
    // 调用 check 指令 (通过日志查看结果)
    const tx = await program.methods
      .check(item)
      .accounts({
        filter: filterAddress,
      })
      .rpc();
    
    console.log("Check Transaction Signature:", tx);
    
    // 等待一段时间确保 RPC 索引了该交易
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 获取并打印程序日志
    const txDetails = await provider.connection.getParsedTransaction(tx, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
    console.log("Program Logs:", txDetails?.meta?.logMessages);

    // 验证日志中包含期望的信息
    const logs = txDetails?.meta?.logMessages || [];
    const found = logs.some(l => l.includes(`Item '${item}' POSSIBLY exists`));
    expect(found).to.equal(true);
  });

  it("验证不存在的元素", async () => {
    const item = "ethereum";

    await program.methods
      .check(item)
      .accounts({
        filter: filterAddress,
      })
      .rpc();
  });
});
