'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChat } from '../hooks/useChat'
import { useSidebar } from '../hooks/useSidebar'
import { useConversations } from '../hooks/useConversations'
import { useProjects } from '../hooks/useProjects'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { onboardingApi } from '@/features/onboarding/services/onboardingApi'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { WelcomeScreen } from './WelcomeScreen'
import { Sidebar } from './Sidebar'
import { ImageAttachment } from '../hooks/useImageAttachments'

export function Chat() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [hasProfile, setHasProfile] = useState<boolean | null>(null)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, router])

  // Re-check onboarding completion on every authenticated chat load — not just
  // once at OAuth callback time. Without this, a user whose profile row was
  // deleted (reset) while still holding a valid JWT gets stuck in /chat forever,
  // since nothing else in the app ever checks profile existence again.
  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return
    }
    let cancelled = false
    onboardingApi.hasProfile()
      .then((has) => {
        if (!cancelled) setHasProfile(has)
      })
      .catch((error) => {
        console.error('Error checking onboarding profile:', error)
        // Fail open: a transient/network error shouldn't bounce a real user
        // into onboarding. Only a confirmed 404 (handled inside hasProfile)
        // should trigger that redirect.
        if (!cancelled) setHasProfile(true)
      })
    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthenticated])

  // Redirect to onboarding once we've confirmed there's no profile
  useEffect(() => {
    if (hasProfile === false) {
      router.push('/onboarding')
    }
  }, [hasProfile, router])

  const chat = useChat()
  const sidebar = useSidebar()
  const conversations = useConversations()
  const { projects, createProject, updateProject, deleteProject, moveConversation, toggleProject } = useProjects()
  // Track conversation IDs we've just created via sendMessage to skip reloading
  const justCreatedRef = useRef<Set<string>>(new Set())
  // Track if messages were loaded from history (skip typing animation)
  const [isLoadedConversation, setIsLoadedConversation] = useState(false)

  const hasMessages = chat.messages.length > 0

  // Load conversation when selected from sidebar
  useEffect(() => {
    if (
      conversations.activeConversationId &&
      conversations.activeConversationId !== chat.conversationId
    ) {
      // Skip loading if we just created this conversation via sendMessage
      if (justCreatedRef.current.has(conversations.activeConversationId)) {
        justCreatedRef.current.delete(conversations.activeConversationId)
        // Just sync the conversationId without reloading
        chat.setConversationId(conversations.activeConversationId)
      } else {
        setIsLoadedConversation(true)
        chat.loadConversation(conversations.activeConversationId)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations.activeConversationId])

  // Handle sending message
  const handleSendMessage = useCallback(async (content: string, attachments?: ImageAttachment[]) => {
    setIsLoadedConversation(false)
    const conversationId = await chat.sendMessage(content, attachments)

    // If a new conversation was created, mark it and refresh the list
    if (conversationId && !conversations.activeConversationId) {
      justCreatedRef.current.add(conversationId)
      conversations.selectConversation(conversationId)
      conversations.fetchConversations()
    }
  }, [chat, conversations])

  // Handle new conversation
  const handleNewConversation = useCallback(() => {
    conversations.selectConversation(null)
    chat.clearMessages()
    sidebar.close()
  }, [conversations, chat, sidebar])

  // Handle clear (same as new conversation in simplified version)
  const handleClear = useCallback(() => {
    conversations.selectConversation(null)
    chat.clearMessages()
  }, [conversations, chat])

  // Handle select conversation
  const handleSelectConversation = useCallback((id: string) => {
    conversations.selectConversation(id)
  }, [conversations])

  // Show loading skeleton while checking auth or onboarding completion
  if (authLoading || !isAuthenticated || hasProfile === null || hasProfile === false) {
    return (
      <div className="flex h-dvh flex-col bg-background overflow-hidden">
        <header className="relative flex h-14 shrink-0 items-center justify-center border-b border-border px-4">
          <span className="font-display font-bold text-[14px] text-foreground tracking-tight">Runmind</span>
        </header>
        <div className="flex-1" />
      </div>
    )
  }

  return (
    <div className="flex h-dvh bg-background overflow-hidden">
      <Sidebar
        isOpen={sidebar.isOpen}
        onClose={sidebar.close}
        conversations={conversations.conversations}
        activeConversationId={conversations.activeConversationId}
        isLoading={conversations.isLoading}
        isLoadingMore={conversations.isLoadingMore}
        hasMore={conversations.hasMore}
        error={conversations.error}
        onNewConversation={handleNewConversation}
        onLoadMore={conversations.loadMore}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={conversations.deleteConversation}
        onRenameConversation={conversations.renameConversation}
        projects={projects}
        onToggleProject={toggleProject}
        onDeleteProject={(id) => deleteProject(id)}
        onRenameProject={(id, name) => updateProject(id, { name })}
        onChangeProjectIcon={(id, icon) => updateProject(id, { icon })}
        onCreateProject={(name, icon) => createProject({ name, icon })}
        onMoveConversation={async (convId, projId) => {
          await moveConversation(convId, projId)
          conversations.fetchConversations()
        }}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <ChatHeader
          onClear={handleClear}
          onToggleSidebar={sidebar.toggle}
          hasMessages={hasMessages}
        />

        {hasMessages ? (
          <MessageList messages={chat.messages} isLoading={chat.isLoading} animate={!isLoadedConversation} />
        ) : (
          <WelcomeScreen onSelectPrompt={handleSendMessage} />
        )}

        <ChatInput onSend={handleSendMessage} disabled={chat.isLoading} />
      </div>
    </div>
  )
}
