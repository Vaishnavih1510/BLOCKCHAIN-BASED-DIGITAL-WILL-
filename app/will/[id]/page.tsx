"use client"

import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { useEffect, useState } from "react"
import { ethers } from "ethers"
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract"
import { useParams, useRouter } from "next/navigation"

interface WillDetails {
  owner: string
  ownerName: string
  status: number
  verificationCount: number
  requiredVerifications: number
  executionTime: number
  beneficiaries: any[]
  assets: any[]
  verifiers: string[]
}

const STATUS_NAMES = ["Active", "Pending", "Executed", "Cancelled"]
const ASSET_TYPES = ["Property", "Money", "Jewelry", "Vehicle", "Other"]

export default function WillDetails() {
  const { isConnected, account } = useWeb3()
  const params = useParams()
  const router = useRouter()
  const willId = params.id as string

  const [will, setWill] = useState<WillDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState(false)

  useEffect(() => {
    if (isConnected) {
      fetchWillDetails()
    }
  }, [isConnected])

  const fetchWillDetails = async () => {
    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

      const willInfo = await contract.getWillInfo(willId)
      const beneficiaries = await contract.getBeneficiaries(willId)
      const assets = await contract.getAssets(willId)
      const verifiers = await contract.getVerifiers(willId)

      setWill({
        owner: willInfo.owner,
        ownerName: willInfo.ownerName,
        status: willInfo.status,
        verificationCount: Number(willInfo.verificationCount),
        requiredVerifications: Number(willInfo.requiredVerifications),
        executionTime: Number(willInfo.executionTime),
        beneficiaries,
        assets,
        verifiers,
      })
    } catch (err) {
      console.error("Error fetching will details:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleExecuteWill = async () => {
    try {
      setExecuting(true)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

      const tx = await contract.executeWill(willId)
      await tx.wait()

      fetchWillDetails()
    } catch (err) {
      console.error("Error executing will:", err)
      alert("Error executing will")
    } finally {
      setExecuting(false)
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

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <Card className="p-8">Loading...</Card>
        </div>
      </>
    )
  }

  if (!will) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg mb-4">Will not found</p>
            <Button onClick={() => router.push("/my-wills")}>Back to My Wills</Button>
          </Card>
        </div>
      </>
    )
  }

  const isOwner = account?.toLowerCase() === will.owner.toLowerCase()
  const canExecute = will.status === 1 && Date.now() / 1000 >= will.executionTime

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Button onClick={() => router.push("/my-wills")} variant="outline" className="mb-6">
            ← Back
          </Button>

          <div className="space-y-6">
            <Card className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold">{will.ownerName}</h1>
                  <p className="text-muted-foreground">Will ID: {willId}</p>
                </div>
                <span className="px-4 py-2 rounded-full font-medium bg-primary/10 text-primary">
                  {STATUS_NAMES[will.status]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Owner Address</p>
                  <p className="font-mono text-sm">{will.owner}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Verifications</p>
                  <p className="text-lg font-bold">
                    {will.verificationCount}/{will.requiredVerifications}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-xl font-bold mb-4">Beneficiaries</h2>
              <div className="space-y-3">
                {will.beneficiaries.map((b, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-muted rounded">
                    <div>
                      <p className="font-medium">{b.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{b.beneficiaryAddress}</p>
                    </div>
                    <p className="font-bold">{Number(b.sharePercentage)}%</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-xl font-bold mb-4">Assets</h2>
              <div className="space-y-3">
                {will.assets.map((a, i) => (
                  <div key={i} className="p-3 bg-muted rounded">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{ASSET_TYPES[a.assetType]}</p>
                        <p className="text-sm text-muted-foreground">{a.description}</p>
                      </div>
                      <p className="font-bold">{ethers.formatEther(a.estimatedValue)} ETH</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {isOwner && will.status === 0 && (
              <Card className="p-8">
                <Button variant="destructive" className="w-full">
                  Cancel Will
                </Button>
              </Card>
            )}

            {canExecute && (
              <Card className="p-8">
                <Button onClick={handleExecuteWill} loading={executing} className="w-full">
                  {executing ? "Executing..." : "Execute Will"}
                </Button>
              </Card>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
