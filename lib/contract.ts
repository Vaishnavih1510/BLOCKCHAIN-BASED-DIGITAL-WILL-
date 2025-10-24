import { ethers } from "ethers"

// Contract ABI (simplified - includes key functions)
export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: "string", name: "_ownerName", type: "string" },
      { internalType: "address[]", name: "_verifiers", type: "address[]" },
      { internalType: "uint256", name: "_requiredVerifications", type: "uint256" },
    ],
    name: "createWill",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_willId", type: "uint256" },
      { internalType: "address", name: "_beneficiaryAddress", type: "address" },
      { internalType: "string", name: "_name", type: "string" },
      { internalType: "uint256", name: "_sharePercentage", type: "uint256" },
    ],
    name: "addBeneficiary",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_willId", type: "uint256" },
      { internalType: "uint8", name: "_assetType", type: "uint8" },
      { internalType: "string", name: "_description", type: "string" },
      { internalType: "uint256", name: "_estimatedValue", type: "uint256" },
    ],
    name: "addAsset",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "verifyDeath",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "executeWill",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "cancelWill",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "getWillInfo",
    outputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "string", name: "ownerName", type: "string" },
      { internalType: "uint8", name: "status", type: "uint8" },
      { internalType: "uint256", name: "verificationCount", type: "uint256" },
      { internalType: "uint256", name: "requiredVerifications", type: "uint256" },
      { internalType: "uint256", name: "executionTime", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "getBeneficiaries",
    outputs: [
      {
        components: [
          { internalType: "address", name: "beneficiaryAddress", type: "address" },
          { internalType: "uint256", name: "sharePercentage", type: "uint256" },
          { internalType: "string", name: "name", type: "string" },
        ],
        internalType: "struct SimpleDigitalWill.Beneficiary[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "getAssets",
    outputs: [
      {
        components: [
          { internalType: "uint8", name: "assetType", type: "uint8" },
          { internalType: "string", name: "description", type: "string" },
          { internalType: "uint256", name: "estimatedValue", type: "uint256" },
        ],
        internalType: "struct SimpleDigitalWill.Asset[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_willId", type: "uint256" }],
    name: "getVerifiers",
    outputs: [{ internalType: "address[]", name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_willId", type: "uint256" },
      { internalType: "address", name: "_verifier", type: "address" },
    ],
    name: "checkIfVerified",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "willCounter",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
]

export const CONTRACT_ADDRESS = "0xef8f9fbc9cb4d4fd00c7dee0d7c660397787904a"

export async function getContract() {
  if (typeof window === "undefined") return null

  const provider = new ethers.BrowserProvider((window as any).ethereum)
  const signer = await provider.getSigner()
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
}

export async function getProvider() {
  if (typeof window === "undefined") return null
  return new ethers.BrowserProvider((window as any).ethereum)
}
