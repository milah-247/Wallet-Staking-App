"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Moon, Sun, Wallet, Zap, TrendingUp } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useWriteContract } from "wagmi";
import CONTRACT_ABI from "@/lib/CONTRACT-ABI.json";
import COHORT7_ABI from "@/lib/COHORT7TOKEN_ABI.json";

// Mock wallet and staking data
interface WalletState {
  isConnected: boolean;
  address: string;
  balance: number;
  stakedAmount: number;
  stakeDuration: number; // in seconds
}

export default function WalletStakingApp() {
  const { address, isConnected } = useAccount();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: "",
    balance: 0,
    stakedAmount: 0,
    stakeDuration: 0,
  });
  const [isStakeModalOpen, setIsStakeModalOpen] = useState(false);
  const [stakeAmount, setStakeAmount] = useState("");
  const [stakeDurationInput, setStakeDurationInput] = useState("");
  const [currentAction, setCurrentAction] = useState<string | null>(null);
  const { data: hash, writeContract } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });
  const CONTRACT_ADDRESS = "0x78f68a870B2454AFb4fa8A944B7c18dAdcA39dDC";
  const TOKEN_ADDRESS = "0x5e5A076293b9d592cA17EBc2CCC6fC5363175d4c";

  const { data: tokenBalance } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: COHORT7_ABI,
    functionName: "balanceOf",
    args: [address],
  });

  console.log(tokenBalance);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }
  }, []);

  // Update wallet state based on Wagmi account
  useEffect(() => {
    if (isConnected && address) {
      setWallet((prev) => ({
        ...prev,
        isConnected: true,
        address: address,
        balance: prev.balance || 0, // Set default balance if not set
      }));
    } else {
      setWallet((prev) => ({
        ...prev,
        isConnected: false,
        address: "",
        // Keep balance and staked amounts on disconnect
      }));
    }
  }, [isConnected, address]);

  // Update state after transaction success
  useEffect(() => {
    if (isSuccess && currentAction) {
      if (currentAction === "stake") {
        const amount = Number.parseFloat(stakeAmount);
        const duration = Number.parseInt(stakeDurationInput);
        setWallet((prev) => ({
          ...prev,
          balance: prev.balance - amount,
          stakedAmount: prev.stakedAmount + amount,
          stakeDuration: duration,
        }));
        setStakeAmount("");
        setStakeDurationInput("");
        setIsStakeModalOpen(false);
      } else if (currentAction === "unstake") {
        setWallet((prev) => ({
          ...prev,
          balance: prev.balance + prev.stakedAmount,
          stakedAmount: 0,
          stakeDuration: 0,
        }));
      }
      setCurrentAction(null);
    }
  }, [isSuccess, currentAction, stakeAmount, stakeDurationInput]);

  // Toggle theme and persist to localStorage
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  // Format address to show first 4 and last 4 characters
  // const formatAddress = (address: string) => {
  //   if (!address) return "";
  //   return `${address.slice(0, 4)}...${address.slice(-4)}`;
  // };

  const getTokens = () => {
    if (isConnected) {
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "getToken",
        args: [],
      });
    }
  };

  const handleStakeSubmit = () => {
    const amount = Number.parseFloat(stakeAmount);
    const duration = Number.parseInt(stakeDurationInput);

    if (isConnected && amount > 0 && duration > 0) {
      setCurrentAction("stake");
      writeContract({
        address: "0x5e5A076293b9d592cA17EBc2CCC6fC5363175d4c",
        abi: COHORT7_ABI,
        functionName: "approve",
        args: [CONTRACT_ADDRESS, amount],
      });

      writeContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "stake",
        args: [amount, duration],
      });
    }
  };

  const unstakeTokens = () => {
    if (isConnected && wallet.stakedAmount > 0) {
      setCurrentAction("unstake");
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "unstake",
        args: [],
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 text-foreground p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header with theme toggle */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              StakeBlock
            </h1>
            <p className="text-sm text-muted-foreground">
              Secure Your Crypto Future
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="border-border bg-transparent hover:bg-accent/10 transition-colors"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Wallet Connection */}
        <Card className="border-border shadow-lg hover:shadow-xl transition-all duration-300 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-6 w-6 text-primary animate-pulse" />
              Wallet Connection
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isConnected ? (
              <ConnectButton accountStatus="full" chainStatus="name" />
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Connected:
                  </span>

                  <span>
                    <ConnectButton chainStatus="none" showBalance={false} />
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Wallet Actions */}
        {isConnected && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Balance and Actions */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-all duration-300 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Wallet Balance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-2xl font-bold">
                  {tokenBalance ? Number(tokenBalance) : 0} TOKENS
                </div>
                <div className="space-y-2">
                  <Button
                    onClick={getTokens}
                    disabled={isLoading}
                    className="w-full transition-all duration-200 hover:scale-105"
                  >
                    {isLoading ? "Processing..." : "Get Tokens (+200)"}
                  </Button>
                  <Dialog
                    open={isStakeModalOpen}
                    onOpenChange={setIsStakeModalOpen}
                  >
                    <DialogTrigger asChild>
                      <Button
                        disabled={isLoading}
                        variant="secondary"
                        className="w-full transition-all duration-200 hover:scale-105"
                      >
                        {isLoading ? "Staking..." : "Stake Tokens"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Stake Tokens</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="stake-amount">Stake Amount</Label>
                          <Input
                            id="stake-amount"
                            type="number"
                            placeholder="Enter amount to stake"
                            value={stakeAmount}
                            onChange={(e) => setStakeAmount(e.target.value)}
                            max={wallet.balance}
                          />
                          <p className="text-sm text-muted-foreground">
                            Available: {wallet.balance} TOKENS
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="stake-duration">
                            Stake Duration (seconds)
                          </Label>
                          <Input
                            id="stake-duration"
                            type="number"
                            placeholder="Enter duration in seconds"
                            value={stakeDurationInput}
                            onChange={(e) =>
                              setStakeDurationInput(e.target.value)
                            }
                          />
                          <p className="text-sm text-muted-foreground">
                            Example: 86400 = 1 day, 604800 = 1 week
                          </p>
                        </div>
                        <Button
                          onClick={handleStakeSubmit}
                          disabled={isLoading}
                          className="w-full transition-all duration-200 hover:scale-105"
                          // disabled={
                          //   !stakeAmount ||
                          //   !stakeDurationInput ||
                          //   Number.parseFloat(stakeAmount) > wallet.balance
                          // }
                        >
                          {isLoading ? "Submitting..." : "Submit Stake"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* Staking Info */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Staking Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Staked Amount:
                    </span>
                    <span className="font-bold">
                      {wallet.stakedAmount} TOKENS
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Stake Duration:
                    </span>
                    <span className="font-bold">
                      {wallet.stakeDuration} seconds
                    </span>
                  </div>
                </div>
                <Button
                  onClick={unstakeTokens}
                  disabled={isLoading}
                  variant="destructive"
                  className="w-full transition-all duration-200 hover:scale-105"
                >
                  {isLoading ? "Unstaking..." : "Unstake All Tokens"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Instructions */}
        {!isConnected && (
          <Card className="border-border shadow-lg hover:shadow-xl transition-all duration-300 bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground text-lg">
                🚀 Connect your wallet to start staking tokens and earning
                rewards.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
