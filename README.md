# Riser

Covenant Floor on RISE Mainnet.

- Chain ID: 4153
- RPC: https://rpc.risechain.com/
- Explorer: https://explorer.risechain.com/
- Gas token: ETH
- Game token: RISER (placeholder until the Curve token address is set on the house)

## House

`0x50b793683a9ad8c231941eeae131e67ad6be5832`

The owner calls `setToken` once. There is no Fast VRF coordinator on mainnet, so a bet is not settled and the floor does not invent a result.

## Run

```
npm install
npm run dev
```

The app listens on port 8080.
