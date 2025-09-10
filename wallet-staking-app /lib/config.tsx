import "@rainbow-me/rainbowkit/styles.css";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
// import { WagmiProvider } from "wagmi";
import { mainnet, sepolia, base, baseSepolia } from "wagmi/chains";
// import { QueryClientProvider, QueryClient } from "@tanstack/react-query";

export const config = getDefaultConfig({
  appName: "StakeBlock",
  projectId: "YOUR_PROJECT_ID",
  chains: [sepolia, base, baseSepolia],
  ssr: true, // If your dApp uses server side rendering (SSR)
});
