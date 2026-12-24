'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { subscriptionApi } from '../services/subscriptionApi'
import { SubscriptionPlan, PixChargeResponse } from '../types/subscription.types'

export function useSubscription() {
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [isOpeningPortal, setIsOpeningPortal] = useState(false)
  const [isCreatingPixCharge, setIsCreatingPixCharge] = useState(false)
  const [pixCharge, setPixCharge] = useState<PixChargeResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { data: plansData, isLoading: isLoadingPlans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => subscriptionApi.getPlans(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })

  const plans: SubscriptionPlan[] = plansData?.plans || []

  const checkout = async (planId: string, promoCode?: string) => {
    setIsCheckingOut(true)
    setError(null)
    try {
      const { url } = await subscriptionApi.checkout(planId, promoCode)
      window.location.href = url
    } catch (err) {
      console.error('Error creating checkout session:', err)
      setError('Erro ao iniciar checkout. Tente novamente.')
    } finally {
      setIsCheckingOut(false)
    }
  }

  // Opens a Pix charge for planId instead of redirecting -- the caller
  // (PlansSection) renders pixCharge in a modal and polls its status.
  const checkoutPix = async (planId: string) => {
    setIsCreatingPixCharge(true)
    setError(null)
    try {
      const charge = await subscriptionApi.checkoutPix(planId)
      setPixCharge(charge)
    } catch (err) {
      console.error('Error creating pix charge:', err)
      setError('Erro ao gerar cobrança Pix. Tente novamente.')
    } finally {
      setIsCreatingPixCharge(false)
    }
  }

  const clearPixCharge = () => setPixCharge(null)

  const openPortal = async (customerId: string) => {
    setIsOpeningPortal(true)
    setError(null)
    try {
      const { url } = await subscriptionApi.openPortal(customerId)
      window.location.href = url
    } catch (err) {
      console.error('Error opening billing portal:', err)
      setError('Erro ao abrir portal de assinatura. Tente novamente.')
    } finally {
      setIsOpeningPortal(false)
    }
  }

  return {
    plans,
    isLoadingPlans,
    isCheckingOut,
    isOpeningPortal,
    isCreatingPixCharge,
    pixCharge,
    error,
    checkout,
    checkoutPix,
    clearPixCharge,
    openPortal,
  }
}
