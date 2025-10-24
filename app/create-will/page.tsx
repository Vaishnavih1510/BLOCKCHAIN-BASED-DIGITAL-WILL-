"use client"

import { useState } from "react"
import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navbar } from "@/components/navbar"
import { ethers } from "ethers"
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract"
import { X, Plus, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

type Step = "owner" | "verifiers" | "beneficiaries" | "assets" | "review"

interface Beneficiary {
  address: string
  name: string
  share: number
}

interface Asset {
  type: number
  description: string
  value: string
}

const ASSET_TYPES = ["Property", "Money", "Jewelry", "Vehicle", "Other"]

export default function CreateWill() {
  const { isConnected, account } = useWeb3()
  const router = useRouter()
  const [step, setStep] = useState<Step>("owner")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Owner info
  const [ownerName, setOwnerName] = useState("")

  // Verifiers
  const [verifiers, setVerifiers] = useState<string[]>([])
  const [verifierInput, setVerifierInput] = useState("")
  const [requiredVerifications, setRequiredVerifications] = useState(1)

  // Beneficiaries
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([])
  const [beneficiaryInput, setBeneficiaryInput] = useState({ address: "", name: "", share: "" })

  // Assets
  const [assets, setAssets] = useState<Asset[]>([])
  const [assetInput, setAssetInput] = useState({ type: 0, description: "", value: "" })

  if (!isConnected) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/30">
          <Card className="p-8 text-center max-w-md border-border/50">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg mb-4 font-medium">Connect Your Wallet</p>
            <p className="text-muted-foreground mb-6">Please connect your wallet to create a will</p>
            <Button onClick={() => router.push("/")} className="w-full">
              Go Home
            </Button>
          </Card>
        </div>
      </>
    )
  }

  const totalBeneficiaryShare = beneficiaries.reduce((sum, b) => sum + b.share, 0)

  const addVerifier = () => {
    setError(null)

    if (!verifierInput.trim()) {
      setError("Please enter a verifier address")
      return
    }

    if (!ethers.isAddress(verifierInput)) {
      setError("Invalid Ethereum address format")
      return
    }

    if (verifiers.includes(verifierInput.toLowerCase())) {
      setError("This address is already added as a verifier")
      return
    }

    setVerifiers([...verifiers, verifierInput.toLowerCase()])
    setVerifierInput("")
  }

  const addBeneficiary = () => {
    setError(null)

    if (!beneficiaryInput.address) {
      setError("Please enter beneficiary address")
      return
    }

    if (!ethers.isAddress(beneficiaryInput.address)) {
      setError("Invalid beneficiary address format")
      return
    }

    if (!beneficiaryInput.name) {
      setError("Please enter beneficiary name")
      return
    }

    if (!beneficiaryInput.share || Number(beneficiaryInput.share) <= 0) {
      setError("Please enter a valid share percentage")
      return
    }

    if (totalBeneficiaryShare + Number(beneficiaryInput.share) > 100) {
      setError(`Total share cannot exceed 100% (current: ${totalBeneficiaryShare}%)`)
      return
    }

    setBeneficiaries([
      ...beneficiaries,
      {
        address: beneficiaryInput.address.toLowerCase(),
        name: beneficiaryInput.name,
        share: Number(beneficiaryInput.share),
      },
    ])
    setBeneficiaryInput({ address: "", name: "", share: "" })
  }

  const addAsset = () => {
    setError(null)

    if (!assetInput.description) {
      setError("Please enter asset description")
      return
    }

    if (!assetInput.value || Number(assetInput.value) <= 0) {
      setError("Please enter a valid asset value")
      return
    }

    setAssets([...assets, { ...assetInput }])
    setAssetInput({ type: 0, description: "", value: "" })
  }

  const handleCreateWill = async () => {
    try {
      setLoading(true)
      setError(null)

      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

      console.log("[v0] Creating will with verifiers:", verifiers)
      const tx = await contract.createWill(ownerName, verifiers, requiredVerifications)
      console.log("[v0] Transaction sent:", tx.hash)

      const receipt = await tx.wait()
      console.log("[v0] Transaction receipt:", receipt)

      if (!receipt) {
        throw new Error("Transaction failed - no receipt")
      }

      // The createWill function returns the willId, we need to decode it from the transaction
      const iface = new ethers.Interface(CONTRACT_ABI)
      let willId = null

      // Try to find WillCreated event in logs
      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog(log)
          if (parsed && parsed.name === "WillCreated") {
            willId = parsed.args[0].toString()
            console.log("[v0] Found willId from event:", willId)
            break
          }
        } catch (e) {
          // Continue to next log
        }
      }

      if (!willId) {
        throw new Error("Could not extract will ID from transaction")
      }

      // Add beneficiaries
      for (const beneficiary of beneficiaries) {
        console.log("[v0] Adding beneficiary:", beneficiary.name)
        const tx2 = await contract.addBeneficiary(willId, beneficiary.address, beneficiary.name, beneficiary.share)
        await tx2.wait()
      }

      // Add assets
      for (const asset of assets) {
        console.log("[v0] Adding asset:", asset.description)
        const valueInWei = ethers.parseEther(asset.value)
        const tx3 = await contract.addAsset(willId, asset.type, asset.description, valueInWei)
        await tx3.wait()
      }

      console.log("[v0] Will created successfully with ID:", willId)
      router.push(`/will/${willId}`)
    } catch (err: any) {
      console.error("[v0] Error creating will:", err)
      setError(err.message || "Error creating will. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4">Create Your Digital Will</h1>
            <div className="flex gap-2">
              {(["owner", "verifiers", "beneficiaries", "assets", "review"] as const).map((s, i) => (
                <div
                  key={s}
                  className={`flex-1 h-2 rounded-full transition-colors ${
                    step === s || (["owner", "verifiers", "beneficiaries", "assets", "review"].indexOf(step) > i)
                      ? "bg-primary"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <Card className="p-4 mb-6 bg-destructive/10 border-destructive/20 flex gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </Card>
          )}

          <Card className="p-8 border-border/50">
            {step === "owner" && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Your Full Name</label>
                  <Input
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="bg-muted/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Wallet Address</label>
                  <Input value={account} disabled className="bg-muted/50" />
                </div>
                <Button onClick={() => setStep("verifiers")} disabled={!ownerName} className="w-full">
                  Next: Add Verifiers
                </Button>
              </div>
            )}

            {step === "verifiers" && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Add Verifier Address</label>
                  <div className="flex gap-2">
                    <Input
                      value={verifierInput}
                      onChange={(e) => setVerifierInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addVerifier()}
                      placeholder="0x..."
                      className="bg-muted/50"
                    />
                    <Button type="button" onClick={addVerifier} variant="outline" className="px-3 bg-transparent">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {verifiers.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Verifiers ({verifiers.length})</label>
                    <div className="space-y-2">
                      {verifiers.map((v) => (
                        <div
                          key={v}
                          className="flex justify-between items-center bg-muted/50 p-3 rounded-lg border border-border/50"
                        >
                          <span className="text-sm font-mono">
                            {v.slice(0, 10)}...{v.slice(-8)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setVerifiers(verifiers.filter((x) => x !== v))}
                            className="hover:bg-destructive/10 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4 text-destructive" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold mb-2">Required Verifications</label>
                  <Input
                    type="number"
                    min="1"
                    max={verifiers.length}
                    value={requiredVerifications}
                    onChange={(e) => setRequiredVerifications(Number(e.target.value))}
                    className="bg-muted/50"
                  />
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => setStep("owner")} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button onClick={() => setStep("beneficiaries")} disabled={verifiers.length === 0} className="flex-1">
                    Next: Add Beneficiaries
                  </Button>
                </div>
              </div>
            )}

            {step === "beneficiaries" && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Beneficiary Address</label>
                    <Input
                      value={beneficiaryInput.address}
                      onChange={(e) => setBeneficiaryInput({ ...beneficiaryInput, address: e.target.value })}
                      placeholder="0x..."
                      className="bg-muted/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Name</label>
                    <Input
                      value={beneficiaryInput.name}
                      onChange={(e) => setBeneficiaryInput({ ...beneficiaryInput, name: e.target.value })}
                      placeholder="Beneficiary name"
                      className="bg-muted/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Share Percentage (Remaining: {100 - totalBeneficiaryShare}%)
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max={100 - totalBeneficiaryShare}
                      value={beneficiaryInput.share}
                      onChange={(e) => setBeneficiaryInput({ ...beneficiaryInput, share: e.target.value })}
                      placeholder="0"
                      className="bg-muted/50"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={addBeneficiary}
                    variant="outline"
                    className="w-full gap-2 bg-transparent"
                  >
                    <Plus className="w-4 h-4" />
                    Add Beneficiary
                  </Button>
                </div>

                {beneficiaries.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Beneficiaries ({beneficiaries.length})</label>
                    <div className="space-y-2">
                      {beneficiaries.map((b, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center bg-muted/50 p-3 rounded-lg border border-border/50"
                        >
                          <div className="text-sm">
                            <div className="font-semibold">{b.name}</div>
                            <div className="text-xs text-muted-foreground">{b.share}%</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setBeneficiaries(beneficiaries.filter((_, idx) => idx !== i))}
                            className="hover:bg-destructive/10 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4 text-destructive" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button onClick={() => setStep("verifiers")} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep("assets")}
                    disabled={beneficiaries.length === 0 || totalBeneficiaryShare !== 100}
                    className="flex-1"
                  >
                    Next: Add Assets
                  </Button>
                </div>
              </div>
            )}

            {step === "assets" && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Asset Type</label>
                    <select
                      value={assetInput.type}
                      onChange={(e) => setAssetInput({ ...assetInput, type: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-input rounded-lg bg-muted/50"
                    >
                      {ASSET_TYPES.map((type, i) => (
                        <option key={i} value={i}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Description</label>
                    <Input
                      value={assetInput.description}
                      onChange={(e) => setAssetInput({ ...assetInput, description: e.target.value })}
                      placeholder="Describe the asset"
                      className="bg-muted/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Estimated Value (ETH)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={assetInput.value}
                      onChange={(e) => setAssetInput({ ...assetInput, value: e.target.value })}
                      placeholder="0.00"
                      className="bg-muted/50"
                    />
                  </div>
                  <Button type="button" onClick={addAsset} variant="outline" className="w-full gap-2 bg-transparent">
                    <Plus className="w-4 h-4" />
                    Add Asset
                  </Button>
                </div>

                {assets.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Assets ({assets.length})</label>
                    <div className="space-y-2">
                      {assets.map((a, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center bg-muted/50 p-3 rounded-lg border border-border/50"
                        >
                          <div className="text-sm">
                            <div className="font-semibold">{ASSET_TYPES[a.type]}</div>
                            <div className="text-xs text-muted-foreground">{a.description}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setAssets(assets.filter((_, idx) => idx !== i))}
                            className="hover:bg-destructive/10 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4 text-destructive" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button onClick={() => setStep("beneficiaries")} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button onClick={() => setStep("review")} className="flex-1">
                    Review & Create
                  </Button>
                </div>
              </div>
            )}

            {step === "review" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold mb-3 text-lg">Owner Information</h3>
                  <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm border border-border/50">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name:</span>
                      <span className="font-medium">{ownerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Wallet:</span>
                      <span className="font-mono text-xs">{account}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-3 text-lg">Verifiers ({verifiers.length})</h3>
                  <div className="bg-muted/50 p-4 rounded-lg space-y-1 text-sm border border-border/50">
                    {verifiers.map((v) => (
                      <div key={v} className="font-mono text-xs">
                        {v}
                      </div>
                    ))}
                    <div className="text-muted-foreground mt-2 pt-2 border-t border-border">
                      Required: {requiredVerifications}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-3 text-lg">Beneficiaries ({beneficiaries.length})</h3>
                  <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm border border-border/50">
                    {beneficiaries.map((b, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{b.name}</span>
                        <span className="font-semibold">{b.share}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-3 text-lg">Assets ({assets.length})</h3>
                  <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm border border-border/50">
                    {assets.map((a, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{a.description}</span>
                        <span className="font-semibold">{a.value} ETH</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => setStep("assets")} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button onClick={handleCreateWill} disabled={loading} className="flex-1">
                    {loading ? "Creating..." : "Create Will"}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  )
}
