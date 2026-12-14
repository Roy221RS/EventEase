import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Tag } from 'lucide-react'

const initialCategories = [
  { id: 1, name: 'Technology', description: 'Technical events and hackathons', count: 8 },
  { id: 2, name: 'Cultural', description: 'Cultural festivals and performances', count: 5 },
  { id: 3, name: 'Sports', description: 'Sports competitions and activities', count: 4 },
  { id: 4, name: 'Workshop', description: 'Learning and skill development', count: 6 },
  { id: 5, name: 'Academic', description: 'Academic seminars and conferences', count: 3 },
]

function Categories() {
  const [categories, setCategories] = useState(initialCategories)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })

  const filtered = categories.filter(category =>
    category.name.toLowerCase().includes(search.toLowerCase())
  )

  const openModal = (category = null) => {
    setEditing(category)
    setForm(category
      ? { name: category.name, description: category.description }
      : { name: '', description: '' }
    )
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editing) {
      setCategories(categories.map(category =>
        category.id === editing.id
          ? { ...category, ...form }
          : category
      ))
    } else {
      setCategories([...categories, {
        id: Date.now(),
        ...form,
        count: 0,
      }])
    }

    setShowModal(false)
  }

  const removeCategory = (id) => {
    if (window.confirm('Delete this category?')) {
      setCategories(categories.filter(category => category.id !== id))
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-violet-600">EVENT ORGANIZATION</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Categories</h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize events into meaningful categories.
          </p>
        </div>

        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Tag className="text-violet-600" size={22} />
          <p className="mt-4 text-sm text-slate-500">Total Categories</p>
          <h2 className="mt-1 text-3xl font-bold">{categories.length}</h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Tag className="text-emerald-600" size={22} />
          <p className="mt-4 text-sm text-slate-500">Events Categorized</p>
          <h2 className="mt-1 text-3xl font-bold">
            {categories.reduce((total, category) => total + category.count, 0)}
          </h2>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Events</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(category => (
                <tr key={category.id} className="border-t border-slate-100">
                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {category.name}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500">
                    {category.description}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold">
                    {category.count}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openModal(category)}
                        className="rounded-lg bg-violet-50 p-2 text-violet-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => removeCategory(category.id)}
                        className="rounded-lg bg-red-50 p-2 text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-10 text-center text-slate-400">
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editing ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X size={22} />
              </button>
            </div>

            <input
              required
              placeholder="Category Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border p-3 text-sm outline-none focus:border-violet-500"
            />

            <textarea
              required
              placeholder="Description"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border p-3 text-sm outline-none focus:border-violet-500"
            />

            <button className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700">
              Save Category
            </button>
          </form>
        </div>
      )}

    </div>
  )
}

export default Categories