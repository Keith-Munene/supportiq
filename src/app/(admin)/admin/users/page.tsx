/**
 * src/app/(admin)/admin/users/page.tsx — Admin: User Management
 *
 * Dedicated page for browsing and searching all platform users.
 * Uses the reusable UserTable component.
 * Supports search by name/email and page-by-page navigation.
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Users } from 'lucide-react'
import UserTable from '@/components/admin/UserTable'
import { Spinner } from '@/components/ui/Button'
import styles from './page.module.css'

interface AdminUser {
  id:        string
  name:      string
  email:     string
  role:      string
  createdAt: string
  ownedOrg?: {
    name:         string
    plan:         { name: string; price: number }
    subscription?: { status: string }
  }
}

export default function AdminUsersPage() {
  const [users, setUsers]         = useState<AdminUser[]>([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [page, setPage]           = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)

  // Debounced search — wait 400ms after typing before fetching
  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  // Reset to page 1 when search changes
  useEffect(() => { setPage(1) }, [debouncedSearch])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (debouncedSearch) params.set('search', debouncedSearch)

      const res  = await fetch(`/api/admin/users?${params}`)
      const data = await res.json()

      if (res.ok) {
        setUsers(data.data)
        setTotalPages(data.pagination.pages)
        setTotalUsers(data.pagination.total)
      }
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>User Management</h1>
          <p className={styles.subtitle}>
            {totalUsers.toLocaleString()} total users registered
          </p>
        </div>
      </div>

      {/* Search + table card */}
      <div className={styles.card}>
        {/* Search bar */}
        <div className={styles.searchRow}>
          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className={styles.searchInput}
            />
          </div>
          {debouncedSearch && (
            <span className={styles.resultCount}>
              Showing results for &quot;{debouncedSearch}&quot;
            </span>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className={styles.loading}><Spinner size={24} /></div>
        ) : users.length === 0 ? (
          <div className={styles.empty}>
            <Users size={32} opacity={0.2} />
            <p>No users found{debouncedSearch ? ` for "${debouncedSearch}"` : ''}</p>
          </div>
        ) : (
          <UserTable
            users={users}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  )
}