"use client"

import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { useEffect, useState } from "react"
import { ethers } from "ethers"
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract"

interface VerifierWill {
  id: string
  ownerName: string
  status: number
  verificationCount: number
  requiredVerifications: number
  hasVerified: boolean
}

const STATUS_NAMES = ["Active", "Pending", "Executed", "Cancelled"]

export default function VerifyPage() {
  const { isConnected, account } = useWeb3()
  const [wills, setWills] = useState<VerifierWill[]>([])
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState<string | null>(null)

  useEffect(() => {
    if (isConnected && account) {
      fetchVerifierWills()
    }
  }, [isConnected, account])

  const fetchVerifierWills = async () => {
    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

      const totalWills = await contract.willCounter()
      const verifierWills: VerifierWill[] = []

      for (let i = 0; i < Number(totalWills); i++) {
        const willInfo = await contract.getWillInfo(i)
        const verifiers = await contract.getVerifiers(i)

        if (verifiers.some((v: string) => v.toLowerCase() === account?.toLowerCase())) {
          const hasVerified = await contract.checkIfVerified(i, account)
          verifierWills.push({
            id: String(i),
            ownerName: willInfo.ownerName,
            status: willInfo.status,
            verificationCount: Number(willInfo.verificationCount),
            requiredVerifications: Number(willInfo.requiredVerifications),
            hasVerified,
          })
        }
      }

      setWills(verifierWills)
    } catch (err) {
      console.error("Error fetching verifier wills:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyDeath = async (willId: string) => {
    try {
      setVerifying(willId)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

      const tx = await contract.verifyDeath(willId)
      await tx.wait()

      fetchVerifierWills()
    } catch (err) {
      console.error("Error verifying death:", err)
      alert("Error verifying death")
    } finally {
      setVerifying(null)
    }
  }

  if (!isConnected) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg mb-4">Please connect your wallet</p>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-8">Verification Dashboard</h1>

          {loading ? (
            <Card className="p-8 text-center">Loading...</Card>
          ) : wills.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No wills to verify</p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {wills.map((will) => (
                <Card key={will.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">{will.ownerName}</h3>
                      <p className="text-sm text-muted-foreground">Will ID: {will.id}</p>
                      <p className="text-sm text-muted-foreground">Status: {STATUS_NAMES[will.status]}</p>
                      <p className="text-sm text-muted-foreground">
                        Verifications: {will.verificationCount}/{will.requiredVerifications}
                      </p>
                    </div>
                    {!will.hasVerified && will.status === 0 && (
                      <Button onClick={() => handleVerifyDeath(will.id)} loading={verifying === will.id}>
                        Verify Death
                      </Button>
                    )}
                    {will.hasVerified && (
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        Verified
                      </span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
