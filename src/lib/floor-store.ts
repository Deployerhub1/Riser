import { create } from "zustand";
import {
  createPublicClient,
  createWalletClient,
  custom,
  formatUnits,
  http,
  isAddress,
  parseUnits,
  type Address,
} from "viem";
import { erc20Abi, HOUSE, houseAbi, rise, ZERO } from "@/lib/chain";

type EthProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export type Notice = { tone: "idle" | "pending" | "ok" | "err"; text: string };

type FloorState = {
  booted: boolean;
  account: Address | null;
  hasWallet: boolean;
  eth: string | null;
  walletRiser: string | null;
  vault: string | null;
  bank: string | null;
  burned: string | null;
  nonce: string | null;
  stakerPot: string | null;
  buyback: string | null;
  dead: Address | null;
  token: Address | null;
  owner: Address | null;
  houseRead: "reading" | "live" | "unread";
  notice: Notice;
  boot: () => Promise<void>;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  refresh: () => Promise<void>;
  deposit: (amount: string) => Promise<void>;
  withdraw: (amount: string) => Promise<void>;
  setToken: (token: string) => Promise<void>;
  setDead: (dead: string) => Promise<void>;
  fundBank: (amount: string) => Promise<void>;
};

const FORGET = "covenant-floor-forget";

const publicClient = createPublicClient({
  chain: rise,
  transport: http(rise.rpcUrls.default.http[0]),
});

function ethereum(): EthProvider | null {
  if (typeof window === "undefined") return null;
  const eth = (window as Window & { ethereum?: EthProvider }).ethereum;
  return eth ?? null;
}

function fmt(value: bigint) {
  const raw = formatUnits(value, 18);
  if (!raw.includes(".")) return raw;
  const trimmed = raw.replace(/0+$/, "").replace(/\.$/, "");
  return trimmed === "" ? "0" : trimmed;
}

function failText(error: unknown) {
  if (error && typeof error === "object" && "shortMessage" in error) {
    const short = (error as { shortMessage?: string }).shortMessage;
    if (short) return short;
  }
  if (error instanceof Error && error.message) {
    return error.message.length > 180 ? `${error.message.slice(0, 180)}…` : error.message;
  }
  return "The transaction did not confirm.";
}

async function ensureChain(eth: EthProvider) {
  const hex = (await eth.request({ method: "eth_chainId" })) as string;
  if (Number(hex) === rise.id) return;
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x1039" }],
    });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code !== 4902) throw error;
    await eth.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: "0x1039",
          chainName: "RISE Mainnet",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: ["https://rpc.risechain.com/"],
          blockExplorerUrls: ["https://explorer.risechain.com/"],
        },
      ],
    });
  }
}

export const useFloor = create<FloorState>((set, get) => ({
  booted: false,
  account: null,
  hasWallet: false,
  eth: null,
  walletRiser: null,
  vault: null,
  bank: null,
  burned: null,
  nonce: null,
  stakerPot: null,
  buyback: null,
  dead: null,
  token: null,
  owner: null,
  houseRead: "reading",
  notice: { tone: "idle", text: "" },

  boot: async () => {
    if (get().booted) {
      await get().refresh();
      return;
    }
    set({ booted: true, hasWallet: Boolean(ethereum()) });
    const eth = ethereum();
    if (eth && sessionStorage.getItem(FORGET) !== "1") {
      try {
        const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
        const account = accounts[0];
        if (account && isAddress(account)) {
          set({ account });
        }
      } catch {
        /* picker stays closed until Connect */
      }
    }
    await get().refresh();
  },

  connect: async () => {
    const eth = ethereum();
    if (!eth) {
      set({
        hasWallet: false,
        notice: {
          tone: "err",
          text: "No wallet on this browser. Use MetaMask, Rabby, or WalletConnect on a device that injects an account.",
        },
      });
      return;
    }
    set({ notice: { tone: "pending", text: "Opening the wallet." } });
    try {
      sessionStorage.removeItem(FORGET);
      await ensureChain(eth);
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      const account = accounts[0];
      if (!account || !isAddress(account)) throw new Error("The wallet returned no account.");
      set({ account, hasWallet: true, notice: { tone: "ok", text: "Wallet connected on RISE." } });
      await get().refresh();
    } catch (error) {
      set({ notice: { tone: "err", text: failText(error) } });
    }
  },

  disconnect: async () => {
    sessionStorage.setItem(FORGET, "1");
    const eth = ethereum();
    if (eth) {
      try {
        await eth.request({
          method: "wallet_revokePermissions",
          params: [{ eth_accounts: {} }],
        });
      } catch {
        /* some wallets have no revoke; the local forget still holds */
      }
    }
    set({
      account: null,
      eth: null,
      walletRiser: null,
      vault: null,
      notice: { tone: "idle", text: "Disconnected. Connect opens the picker again." },
    });
  },

  refresh: async () => {
    try {
      const [bank, burned, nonce, stakerPot, buyback, dead, token, owner] = await Promise.all([
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "bank" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "burned" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "nonce" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "stakerPot" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "buybackBalance" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "deadWallet" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "riser" }),
        publicClient.readContract({ address: HOUSE, abi: houseAbi, functionName: "owner" }),
      ]);
      const next: Partial<FloorState> = {
        bank: fmt(bank),
        burned: fmt(burned),
        nonce: nonce.toString(),
        stakerPot: fmt(stakerPot),
        buyback: fmt(buyback),
        dead,
        token,
        owner,
        houseRead: "live",
      };
      const account = get().account;
      if (account) {
        const ethBal = await publicClient.getBalance({ address: account });
        next.eth = fmt(ethBal);
        const vault = await publicClient.readContract({
          address: HOUSE,
          abi: houseAbi,
          functionName: "vault",
          args: [account],
        });
        next.vault = fmt(vault);
        if (token !== ZERO) {
          const wallet = await publicClient.readContract({
            address: token,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [account],
          });
          next.walletRiser = fmt(wallet);
        } else {
          next.walletRiser = null;
        }
      }
      set(next);
    } catch {
      set({ houseRead: "unread" });
    }
  },

  deposit: async (amount) => {
    await writeAmount(get, set, "deposit", amount);
  },

  withdraw: async (amount) => {
    await writeAmount(get, set, "withdraw", amount);
  },

  setToken: async (token) => {
    if (!isAddress(token)) {
      set({ notice: { tone: "err", text: "That is not an address." } });
      return;
    }
    await write(get, set, "Set the RISER address on the house.", (account, wallet) =>
      wallet.writeContract({
        address: HOUSE,
        abi: houseAbi,
        functionName: "setToken",
        args: [token],
        account,
        chain: rise,
      }),
    );
  },

  setDead: async (dead) => {
    if (!isAddress(dead)) {
      set({ notice: { tone: "err", text: "That is not an address." } });
      return;
    }
    await write(get, set, "Set the dead wallet.", (account, wallet) =>
      wallet.writeContract({
        address: HOUSE,
        abi: houseAbi,
        functionName: "setDeadWallet",
        args: [dead],
        account,
        chain: rise,
      }),
    );
  },

  fundBank: async (amount) => {
    await writeAmount(get, set, "fundBank", amount);
  },
}));

async function writeAmount(
  get: () => FloorState,
  set: (partial: Partial<FloorState>) => void,
  fn: "deposit" | "withdraw" | "fundBank",
  amount: string,
) {
  let units: bigint;
  try {
    units = parseUnits(amount.trim(), 18);
  } catch {
    set({ notice: { tone: "err", text: "Enter a RISER amount." } });
    return;
  }
  if (units <= 0n) {
    set({ notice: { tone: "err", text: "Amount must be greater than zero." } });
    return;
  }
  const label =
    fn === "deposit" ? "Deposit into the vault." : fn === "withdraw" ? "Withdraw from the vault." : "Fund the house bank.";
  await write(get, set, label, async (account, wallet) => {
    if (fn === "deposit" || fn === "fundBank") {
      const token = get().token;
      if (!token || token === ZERO) throw new Error("RISER is not set on the house.");
      const allowance = await publicClient.readContract({
        address: token,
        abi: erc20Abi,
        functionName: "allowance",
        args: [account, HOUSE],
      });
      if (allowance < units) {
        set({ notice: { tone: "pending", text: "Approve RISER for the house, then confirm the move." } });
        const approveHash = await wallet.writeContract({
          address: token,
          abi: erc20Abi,
          functionName: "approve",
          args: [HOUSE, units],
          account,
          chain: rise,
        });
        const approveReceipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
        if (approveReceipt.status !== "success") throw new Error("The approval did not succeed.");
      }
    }
    return wallet.writeContract({
      address: HOUSE,
      abi: houseAbi,
      functionName: fn,
      args: [units],
      account,
      chain: rise,
    });
  });
}

async function write(
  get: () => FloorState,
  set: (partial: Partial<FloorState>) => void,
  label: string,
  send: (
    account: Address,
    wallet: ReturnType<typeof createWalletClient>,
  ) => Promise<`0x${string}`>,
) {
  const eth = ethereum();
  const account = get().account;
  if (!eth || !account) {
    set({ notice: { tone: "err", text: "Connect a wallet on RISE first." } });
    return;
  }
  set({ notice: { tone: "pending", text: label } });
  try {
    await ensureChain(eth);
    const wallet = createWalletClient({ account, chain: rise, transport: custom(eth) });
    const hash = await send(account, wallet);
    set({ notice: { tone: "pending", text: "Waiting for the RISE receipt." } });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") {
      set({ notice: { tone: "err", text: "The transaction failed. Nothing was marked complete." } });
      return;
    }
    set({
      notice: {
        tone: "ok",
        text: `Confirmed ${hash.slice(0, 10)}…${hash.slice(-4)}.`,
      },
    });
    await get().refresh();
  } catch (error) {
    set({ notice: { tone: "err", text: failText(error) } });
  }
}
