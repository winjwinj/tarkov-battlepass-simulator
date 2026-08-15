<script lang="ts">
  import { onMount } from 'svelte'
  import {
    battlepassPages,
    createDocumentInventory,
    documentTypes,
    type DocumentInventory,
    type RewardItem,
  } from './lib/battlepass'

  const STORAGE_KEY = 'tarkov-battlepass-simulator'
  const SAVED_STATES_KEY = 'tarkov-battlepass-simulator-saves'
  const allRewardIds = new Set(battlepassPages.flatMap((page) => page.items.map((item) => item.id)))

  interface SavedSimulation {
    id: string
    name: string
    claimedIds: string[]
    currentPageIndex: number
    selectedItemId: string
    savedAt: number
  }

  let currentPageIndex = 0
  let selectedItemId = battlepassPages[0].items[0].id
  let claimedIds: string[] = []
  let savedStates: SavedSimulation[] = []
  let saveName = ''
  let statusMessage = 'Double-click a reward to claim it, or select it to view the details.'

  $: claimedSet = new Set(claimedIds)
  $: spent = calculateSpent(claimedIds)
  $: totalDocumentsUsed = documentTypes.reduce(
    (total, document) => total + spent[document.id],
    0,
  )
  $: pageUnlockStates = battlepassPages.map((page, pageIndex) => {
    if (pageIndex === 0) {
      return { unlocked: true, needed: 0 }
    }

    const previousClaims = battlepassPages[pageIndex - 1].items.filter((item) =>
      claimedSet.has(item.id),
    ).length
    const needed = Math.max(0, page.requiredPreviousClaims - previousClaims)
    return { unlocked: needed === 0, needed }
  })
  $: currentPage = battlepassPages[currentPageIndex]
  $: selectedItem =
    currentPage.items.find((item) => item.id === selectedItemId) ?? currentPage.items[0]
  $: currentPageClaimed = currentPage.items.filter((item) => claimedSet.has(item.id)).length
  $: totalItems = battlepassPages.reduce((total, page) => total + page.items.length, 0)
  $: progressPercent = Math.round((claimedIds.length / totalItems) * 100)
  $: unlockedPageCount = pageUnlockStates.filter((state) => state.unlocked).length

  onMount(() => {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { claimedIds?: unknown }

        if (Array.isArray(parsed.claimedIds)) {
          const savedClaims = parsed.claimedIds.filter(
            (id): id is string => typeof id === 'string' && allRewardIds.has(id),
          )
          claimedIds = pruneLockedClaims(savedClaims)
        }

        statusMessage = 'Your saved simulation was restored.'
      } catch {
        localStorage.removeItem(STORAGE_KEY)
        statusMessage = 'The saved simulation could not be read, so a new plan was started.'
      }
    }

    const storedStates = localStorage.getItem(SAVED_STATES_KEY)

    if (storedStates) {
      try {
        const parsed: unknown = JSON.parse(storedStates)
        if (!Array.isArray(parsed)) {
          throw new Error('Saved simulations must be an array.')
        }

        savedStates = parsed.filter(isSavedSimulation)
        if (savedStates.length !== parsed.length) {
          persistSavedStates()
        }
      } catch {
        localStorage.removeItem(SAVED_STATES_KEY)
        savedStates = []
        statusMessage = 'Named saves could not be read and were cleared.'
      }
    }
  })

  function isSavedSimulation(value: unknown): value is SavedSimulation {
    if (typeof value !== 'object' || value === null) {
      return false
    }

    const candidate = value as Record<string, unknown>
    return (
      typeof candidate.id === 'string' &&
      typeof candidate.name === 'string' &&
      Array.isArray(candidate.claimedIds) &&
      candidate.claimedIds.every((id) => typeof id === 'string') &&
      typeof candidate.currentPageIndex === 'number' &&
      Number.isInteger(candidate.currentPageIndex) &&
      typeof candidate.selectedItemId === 'string' &&
      typeof candidate.savedAt === 'number' &&
      Number.isFinite(candidate.savedAt)
    )
  }

  function calculateSpent(ids: string[]): DocumentInventory {
    const selectedIds = new Set(ids)
    const totals = createDocumentInventory(0)

    for (const page of battlepassPages) {
      for (const item of page.items) {
        if (!selectedIds.has(item.id)) {
          continue
        }

        for (const document of documentTypes) {
          totals[document.id] += item.costs[document.id] ?? 0
        }
      }
    }

    return totals
  }

  function totalDocumentCost(item: RewardItem): number {
    return Object.values(item.costs).reduce((total, cost) => total + cost, 0)
  }

  function totalDocumentsForClaims(ids: string[]): number {
    const totals = calculateSpent(ids)
    return documentTypes.reduce((total, document) => total + totals[document.id], 0)
  }

  function optimizeUnlockPath(): void {
    const optimizedClaims = battlepassPages.slice(0, -1).flatMap((page, pageIndex) => {
      const requiredClaims = battlepassPages[pageIndex + 1].requiredPreviousClaims
      return [...page.items]
        .sort((left, right) => totalDocumentCost(left) - totalDocumentCost(right))
        .slice(0, requiredClaims)
        .map((item) => item.id)
    })
    const optimizedSpent = calculateSpent(optimizedClaims)
    const optimizedTotal = documentTypes.reduce(
      (total, document) => total + optimizedSpent[document.id],
      0,
    )

    claimedIds = optimizedClaims
    currentPageIndex = battlepassPages.length - 1
    selectedItemId = battlepassPages[currentPageIndex].items[0].id
    statusMessage = `Optimized path selected: ${optimizedClaims.length} rewards using ${optimizedTotal} documents.`
    persist()
  }

  function pageIsUnlocked(pageIndex: number, ids = claimedIds): boolean {
    if (pageIndex === 0) {
      return true
    }

    const previousPage = battlepassPages[pageIndex - 1]
    const selectedIds = new Set(ids)
    const previousClaims = previousPage.items.filter((item) => selectedIds.has(item.id)).length
    return previousClaims >= battlepassPages[pageIndex].requiredPreviousClaims
  }

  function pruneLockedClaims(ids: string[]): string[] {
    const retainedIds = new Set(ids)

    for (let pageIndex = 1; pageIndex < battlepassPages.length; pageIndex += 1) {
      if (pageIsUnlocked(pageIndex, [...retainedIds])) {
        continue
      }

      for (const item of battlepassPages[pageIndex].items) {
        retainedIds.delete(item.id)
      }
    }

    return [...retainedIds]
  }

  function selectPage(pageIndex: number): void {
    currentPageIndex = pageIndex
    selectedItemId = battlepassPages[pageIndex].items[0].id
  }

  function selectItem(item: RewardItem): void {
    selectedItemId = item.id
  }

  function lootItem(item: RewardItem): void {
    selectedItemId = item.id

    if (claimedSet.has(item.id)) {
      statusMessage = `${item.name} is already in the plan.`
      return
    }

    if (!pageIsUnlocked(currentPageIndex)) {
      statusMessage = `Page ${currentPage.number} is still locked.`
      return
    }

    claimedIds = [...claimedIds, item.id]
    statusMessage = `${item.name} added to the plan.`
    persist()
  }

  function toggleItem(item: RewardItem): void {
    selectedItemId = item.id

    if (!claimedSet.has(item.id)) {
      lootItem(item)
      return
    }

    const nextClaims = claimedIds.filter((id) => id !== item.id)
    const prunedClaims = pruneLockedClaims(nextClaims)
    const removedCount = claimedIds.length - prunedClaims.length
    claimedIds = prunedClaims
    statusMessage =
      removedCount > 1
        ? `Removed ${item.name} and ${removedCount - 1} reward(s) from pages it locked.`
        : `Removed ${item.name} from the plan.`
    persist()
  }

  function persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ claimedIds }))
  }

  function persistSavedStates(): void {
    localStorage.setItem(SAVED_STATES_KEY, JSON.stringify(savedStates))
  }

  function saveCurrentState(event: SubmitEvent): void {
    event.preventDefault()
    const name = saveName.trim()

    if (!name) {
      statusMessage = 'Enter a name before saving this state.'
      return
    }

    const existing = savedStates.find((state) => state.name.toLowerCase() === name.toLowerCase())
    if (existing && !window.confirm(`"${existing.name}" already exists. Overwrite this saved state?`)) {
      return
    }

    const snapshot: SavedSimulation = {
      id: existing?.id ?? crypto.randomUUID(),
      name,
      claimedIds: [...claimedIds],
      currentPageIndex,
      selectedItemId,
      savedAt: Date.now(),
    }

    savedStates = existing
      ? savedStates.map((state) => (state.id === existing.id ? snapshot : state))
      : [snapshot, ...savedStates]
    saveName = ''
    persistSavedStates()
    statusMessage = existing ? `Updated saved state "${name}".` : `Saved state "${name}".`
  }

  function loadSavedState(savedState: SavedSimulation): void {
    const restoredClaims = savedState.claimedIds.filter((id) => allRewardIds.has(id))
    claimedIds = pruneLockedClaims(restoredClaims)
    currentPageIndex = Math.min(
      battlepassPages.length - 1,
      Math.max(0, savedState.currentPageIndex),
    )
    const restoredPage = battlepassPages[currentPageIndex]
    selectedItemId = restoredPage.items.some((item) => item.id === savedState.selectedItemId)
      ? savedState.selectedItemId
      : restoredPage.items[0].id
    statusMessage = `Loaded saved state "${savedState.name}".`
    persist()
  }

  function deleteSavedState(savedState: SavedSimulation): void {
    savedStates = savedStates.filter((state) => state.id !== savedState.id)
    persistSavedStates()
    statusMessage = `Deleted saved state "${savedState.name}".`
  }

  function resetSimulation(): void {
    claimedIds = []
    currentPageIndex = 0
    selectedItemId = battlepassPages[0].items[0].id
    statusMessage = 'Simulation reset.'
    localStorage.removeItem(STORAGE_KEY)
  }
</script>

<svelte:head>
  <title>Tarkov Battlepass Simulator</title>
  <meta
    name="description"
    content="Plan Escape from Tarkov battlepass rewards and document spending."
  />
</svelte:head>

<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <div class="season-mark">S1</div>
      <div>
        <p class="eyebrow">Season one planning tool</p>
        <h1>Tarkov Battlepass Simulator</h1>
      </div>
    </div>

    <div class="overall-progress">
      <div class="progress-copy">
        <span>{claimedIds.length} / {totalItems} rewards planned</span>
        <strong>{progressPercent}%</strong>
      </div>
      <div class="progress-track" aria-label={`Battlepass progress: ${progressPercent}%`}>
        <div class="progress-fill" style:width={`${progressPercent}%`}></div>
      </div>
    </div>

    <div class="topbar-actions">
      <button class="button primary" type="button" onclick={optimizeUnlockPath}>
        Optimize path
      </button>
      <button class="button ghost" type="button" onclick={resetSimulation}>Reset</button>
    </div>
  </header>

  <section class="save-panel panel">
    <div class="save-panel-header">
      <div>
        <p class="eyebrow">Saved simulations</p>
        <h2>Save and reload states</h2>
      </div>
      <form class="save-form" onsubmit={saveCurrentState}>
        <input
          type="text"
          maxlength="40"
          placeholder="Name"
          aria-label="Name"
          bind:value={saveName}
        />
        <button class="button primary compact" type="submit">Save current</button>
      </form>
    </div>

    {#if savedStates.length === 0}
      <p class="empty-saves">No named states saved yet.</p>
    {:else}
      <div class="saved-state-list">
        {#each savedStates as savedState (savedState.id)}
          <div class="saved-state">
            <span class="saved-state-copy">
              <strong>{savedState.name}</strong>
              <small>
                {savedState.claimedIds.length} rewards ·
                {totalDocumentsForClaims(savedState.claimedIds)} documents
              </small>
            </span>
            <span class="saved-state-actions">
              <button
                class="button ghost compact"
                type="button"
                onclick={() => loadSavedState(savedState)}
              >
                Load
              </button>
              <button
                class="button ghost danger compact"
                type="button"
                onclick={() => deleteSavedState(savedState)}
              >
                Delete
              </button>
            </span>
          </div>
        {/each}
      </div>
    {/if}
  </section>

  <nav class="page-tabs" aria-label="Battlepass pages">
    {#each battlepassPages as page, index}
      <button
        type="button"
        class:active={index === currentPageIndex}
        class:locked={!pageUnlockStates[index].unlocked}
        aria-current={index === currentPageIndex ? 'page' : undefined}
        onclick={() => selectPage(index)}
      >
        <span>{String(page.number).padStart(2, '0')}</span>
        <small>
          {pageUnlockStates[index].unlocked
            ? page.title
            : `${pageUnlockStates[index].needed} to unlock`}
        </small>
      </button>
    {/each}
  </nav>

  <main class="workspace">
    <section class="reward-panel panel">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Reward list</p>
          <h2>Page {currentPage.number}: {currentPage.title}</h2>
        </div>
        <span>{currentPageClaimed}/{currentPage.items.length} claimed</span>
      </div>

      {#if !pageUnlockStates[currentPageIndex].unlocked}
        <div class="lock-notice">
          <span class="lock-icon">×</span>
          <div>
            <strong>Page locked</strong>
            <p>
              Claim {currentPage.requiredPreviousClaims} rewards on page
              {currentPage.number - 1} to unlock it.
            </p>
          </div>
        </div>
      {/if}

      <div class="reward-grid" class:page-locked={!pageUnlockStates[currentPageIndex].unlocked}>
        {#each currentPage.items as item}
          {@const claimed = claimedSet.has(item.id)}
          <button
            type="button"
            class="reward-card"
            class:selected={selectedItem.id === item.id}
            class:claimed
            aria-pressed={claimed}
            onclick={() => selectItem(item)}
            ondblclick={() => toggleItem(item)}
          >
            <img
              class="reward-thumbnail"
              src={item.image}
              alt=""
              loading="lazy"
              aria-hidden="true"
            />
            <span class="reward-info">
              <small>{item.category}</small>
              <strong>{item.name}</strong>
              <span class="reward-cost-total">{totalDocumentCost(item)} documents</span>
            </span>
          </button>
        {/each}
      </div>

      <div class="page-rule">
        {#if currentPage.number < battlepassPages.length}
          <span>
            Claim {battlepassPages[currentPageIndex + 1].requiredPreviousClaims} rewards here to
            unlock page {currentPage.number + 1}.
          </span>
        {:else}
          <span>This is the final battlepass page.</span>
        {/if}
        <strong>{unlockedPageCount} / {battlepassPages.length} pages unlocked</strong>
      </div>
    </section>

    <aside class="detail-panel panel">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Selected reward</p>
          <h2>{selectedItem.name}</h2>
        </div>
        <span class="category-tag">{selectedItem.category}</span>
      </div>

      <div class="reward-preview" class:claimed={claimedSet.has(selectedItem.id)}>
        <img src={selectedItem.image} alt={selectedItem.name} />
        {#if claimedSet.has(selectedItem.id)}
          <small>Planned</small>
        {/if}
      </div>

      <p class="description">{selectedItem.description}</p>

      <div class="costs">
        <p class="eyebrow">Documents required</p>
        {#each documentTypes as document}
          {@const cost = selectedItem.costs[document.id] ?? 0}
          {#if cost > 0}
            <div class="cost-row">
              <span class="document-icon" style:--document-color={document.color}>
                <img src={document.image} alt="" />
              </span>
              <span>{document.name}</span>
              <strong>{cost}</strong>
            </div>
          {/if}
        {/each}
      </div>

      <button
        class="button primary claim-button"
        class:remove={claimedSet.has(selectedItem.id)}
        type="button"
        disabled={!claimedSet.has(selectedItem.id) &&
          !pageUnlockStates[currentPageIndex].unlocked}
        onclick={() => toggleItem(selectedItem)}
      >
        {#if claimedSet.has(selectedItem.id)}
          Remove from plan
        {:else if !pageUnlockStates[currentPageIndex].unlocked}
          Page locked
        {:else}
          Claim planned reward
        {/if}
      </button>

    </aside>
  </main>

  <section class="documents-panel panel">
    <div class="documents-heading">
      <div>
        <p class="eyebrow">Document usage</p>
        <h2>Documents used</h2>
      </div>
      <p><strong>{totalDocumentsUsed}</strong> total documents used</p>
    </div>

    <div class="document-grid">
      {#each documentTypes as document}
        <div class="document-card" style:--document-color={document.color}>
          <span class="document-icon">
            <img src={document.image} alt="" />
          </span>
          <span class="document-name">{document.name}</span>
          <span class="document-numbers">
            <strong>{spent[document.id]}</strong>
            <small>used</small>
          </span>
        </div>
      {/each}
    </div>
  </section>

</div>
