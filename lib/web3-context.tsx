"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { ethers } from "ethers"

interface Web3ContextType {
  account: string | null
  isConnected: boolean
  isConnecting: boolean
  chainId: number | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  error: string | null
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [chainId, setChainId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    checkConnection()
    if (typeof window !== "undefined" && (window as any).ethereum) {
      ;(window as any).ethereum.on("accountsChanged", handleAccountsChanged)
      ;(window as any).ethereum.on("chainChanged", () => window.location.reload())
    }
    return () => {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        ;(window as any).ethereum.removeListener("accountsChanged", handleAccountsChanged)
      }
    }
  }, [])

  const checkConnection = async () => {
    try {
      if (typeof window === "undefined" || !(window as any).ethereum) return

      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const accounts = await provider.listAccounts()
      const network = await provider.getNetwork()

      if (accounts.length > 0) {
        setAccount(accounts[0].address)
        setIsConnected(true)
        setChainId(Number(network.chainId))
      }
    } catch (err) {
      console.error("Error checking connection:", err)
    }
  }

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      setAccount(null)
      setIsConnected(false)
    } else {
      setAccount(accounts[0])
      setIsConnected(true)
    }
  }

  const connectWallet = async () => {
    try {
      setIsConnecting(true)
      setError(null)

      if (typeof window === "undefined" || !(window as any).ethereum) {
        setError("MetaMask not installed")
        return
      }

      const accounts = await (window as any).ethereum.request({
        method: "eth_requestAccounts",
      })

      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const network = await provider.getNetwork()

      setAccount(accounts[0])
      setIsConnected(true)
      setChainId(Number(network.chainId))
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet")
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setIsConnected(false)
    setChainId(null)
  }

  return (
    <Web3Context.Provider
      value={{ account, isConnected, isConnecting, chainId, connectWallet, disconnectWallet, error }}
    >
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error("useWeb3 must be used within Web3Provider")
  }
  return context
}
