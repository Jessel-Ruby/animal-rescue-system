import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import { formatAnimalId } from '../../lib/ids'

export default function Inbox() {
  const { employee } = useAuth()
  const myFosterId = employee?.foster_id
  const canUseInbox =
    myFosterId &&
    ['admin', 'staff', 'volunteer'].includes(employee?.role)

  const [homes, setHomes] = useState([])
  const [unreadCounts, setUnreadCounts] = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [animals, setAnimals] = useState([])
  const [body, setBody] = useState('')
  const [animalId, setAnimalId] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!canUseInbox) return
    let cancelled = false

    async function load() {
      const [homesRes, unreadRes, animalsRes] = await Promise.all([
        supabase
          .from('foster_home')
          .select('foster_id, name')
          .neq('foster_id', myFosterId)
          .order('name'),
        supabase
          .from('messages')
          .select('from_foster_id')
          .eq('to_foster_id', myFosterId)
          .is('read_at', null),
        supabase
          .from('animals')
          .select('animal_id, name, species')
          .order('animal_id', { ascending: false }),
      ])

      if (cancelled) return
      const err = homesRes.error || unreadRes.error || animalsRes.error
      if (err) {
        setError(err.message)
        return
      }

      const counts = {}
      for (const row of unreadRes.data || []) {
        counts[row.from_foster_id] = (counts[row.from_foster_id] || 0) + 1
      }

      let nextError = ''

      if (selectedId) {
        const { error: readErr } = await supabase.rpc('mark_read', {
          p_other_foster_id: selectedId,
        })
        if (cancelled) return
        if (readErr) {
          nextError = readErr.message
        } else {
          delete counts[selectedId]
        }

        const msgRes = await supabase
          .from('messages')
          .select('message_id, from_foster_id, to_foster_id, sent_by, animal_id, body, created_at, read_at, animal:animal_id(animal_id, name)')
          .or(
            `and(from_foster_id.eq.${myFosterId},to_foster_id.eq.${selectedId}),and(from_foster_id.eq.${selectedId},to_foster_id.eq.${myFosterId})`,
          )
          .order('created_at', { ascending: true })

        if (cancelled) return
        if (msgRes.error) {
          setError(msgRes.error.message)
          return
        }
        setMessages(msgRes.data || [])
      }

      setError(nextError)
      setHomes(homesRes.data || [])
      setUnreadCounts(counts)
      setAnimals(animalsRes.data || [])
    }

    load()
    const timer = setInterval(load, 10000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [canUseInbox, myFosterId, selectedId, reload])

  function openConversation(otherFosterId) {
    setError('')
    setSelectedId(otherFosterId)
  }

  async function handleSend(e) {
    e.preventDefault()
    if (!canUseInbox) return setError('A staff account with an assigned foster home is required.')
    if (!selectedId) return
    if (!body.trim()) return setError('Message cannot be empty.')
    if (sending) return

    setError('')
    setSending(true)
    try {
      const { error: sendErr } = await supabase.rpc('send_message', {
        p_to_foster_id: selectedId,
        p_body: body.trim(),
        p_animal_id: animalId ? Number(animalId) : null,
      })

      if (sendErr) return setError(sendErr.message)

      setBody('')
      setAnimalId('')
      setReload((n) => n + 1)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to send message.')
    } finally {
      setSending(false)
    }
  }

  if (!canUseInbox) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6 space-y-2">
          <h1 className="text-2xl font-bold">Foster home inbox</h1>
          <p className="text-gray-600">
            This inbox requires a staff account assigned to a foster home.
          </p>
        </div>
      </div>
    )
  }

  const selectedHome = homes.find((h) => h.foster_id === selectedId)

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Foster home inbox</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="grid md:grid-cols-3 gap-4">
        <aside className="bg-white rounded shadow p-3 space-y-2">
          <h2 className="font-semibold text-sm text-gray-600 uppercase">Other foster homes</h2>
          {homes.length === 0 && !error && (
            <p className="text-sm text-gray-500">No other foster homes found.</p>
          )}
          <ul className="space-y-1">
            {homes.map((h) => {
              const unread = unreadCounts[h.foster_id] || 0
              const active = selectedId === h.foster_id
              return (
                <li key={h.foster_id}>
                  <button
                    type="button"
                    onClick={() => openConversation(h.foster_id)}
                    className={`w-full text-left px-3 py-2 rounded flex items-center justify-between text-sm ${
                      active ? 'bg-emerald-700 text-white' : 'hover:bg-gray-100'
                    }`}
                  >
                    <span>{h.name}</span>
                    {unread > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          active ? 'bg-white text-emerald-700' : 'bg-red-600 text-white'
                        }`}
                      >
                        {unread}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        <section className="md:col-span-2 bg-white rounded shadow p-4 flex flex-col min-h-96 space-y-4">
          {!selectedId ? (
            <p className="text-gray-500 text-sm m-auto">Select a foster home to view messages.</p>
          ) : (
            <>
              <h2 className="font-bold border-b pb-2">{selectedHome?.name || 'Conversation'}</h2>

              <div className="flex-1 space-y-2 max-h-96 overflow-y-auto">
                {messages.length === 0 && (
                  <p className="text-sm text-gray-500">No messages yet. Say hello!</p>
                )}
                {messages.map((m) => {
                  const mine = m.from_foster_id === myFosterId
                  return (
                    <div
                      key={m.message_id}
                      className={`p-3 rounded max-w-md text-sm space-y-1 ${
                        mine ? 'ml-auto bg-emerald-50 border border-emerald-200' : 'bg-gray-100'
                      }`}
                    >
                      {m.animal && (
                        <p className="text-xs font-mono text-emerald-700">
                          Re: {formatAnimalId(m.animal.animal_id)} {m.animal.name || ''}
                        </p>
                      )}
                      <p>{m.body}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(m.created_at).toLocaleString()}
                      </p>
                    </div>
                  )
                })}
              </div>

              <form onSubmit={handleSend} className="border-t pt-3 space-y-2">
                <select
                  value={animalId}
                  onChange={(e) => setAnimalId(e.target.value)}
                  className="w-full border p-2 rounded text-sm"
                >
                  <option value="">Optional: tag an animal…</option>
                  {animals.map((a) => (
                    <option key={a.animal_id} value={a.animal_id}>
                      {formatAnimalId(a.animal_id)} {a.name || 'Unnamed'} ({a.species})
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="flex-1 border p-2 rounded text-sm"
                    placeholder="Write a message…"
                    required
                  />
                  <button
                    disabled={sending}
                    className="bg-emerald-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
