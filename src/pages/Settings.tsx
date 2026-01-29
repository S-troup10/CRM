import { useState } from 'react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import { useCreateProduct, useDeleteProduct, useProducts, useUpdateProduct } from '../queries/products'
import { useCreateRep, useDeleteRep, useReps, useUpdateRep } from '../queries/reps'
import { useToast } from '../components/ui/Toast'

const Settings = () => {
  const { data: reps = [], isLoading: repsLoading } = useReps(true)
  const { data: products = [], isLoading: productsLoading } = useProducts(true)
  const [repName, setRepName] = useState('')
  const [productName, setProductName] = useState('')

  const createRep = useCreateRep()
  const updateRep = useUpdateRep()
  const deleteRep = useDeleteRep()

  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const { push } = useToast()

  const handleCreateRep = async () => {
    if (!repName.trim()) return
    try {
      await createRep.mutateAsync(repName.trim())
      setRepName('')
      push({ title: 'Rep created', tone: 'success' })
    } catch (error) {
      push({ title: 'Rep create failed', description: (error as Error).message, tone: 'danger' })
    }
  }

  const handleCreateProduct = async () => {
    if (!productName.trim()) return
    try {
      await createProduct.mutateAsync(productName.trim())
      setProductName('')
      push({
        title: 'Product created',
        tone: 'success',
      })
    } catch (error) {
      push({
        title: 'Product create failed',
        description: (error as Error).message,
        tone: 'danger',
      })
    }
  }

  const handleToggleRep = async (id: string, active: boolean) => {
    try {
      await updateRep.mutateAsync({ id, active: !active })
      push({ title: active ? 'Rep deactivated' : 'Rep activated', tone: 'success' })
    } catch (error) {
      push({ title: 'Update failed', description: (error as Error).message, tone: 'danger' })
    }
  }

  const handleToggleProduct = async (id: string, active: boolean) => {
    try {
      await updateProduct.mutateAsync({ id, active: !active })
      push({ title: active ? 'Product deactivated' : 'Product activated', tone: 'success' })
    } catch (error) {
      push({ title: 'Update failed', description: (error as Error).message, tone: 'danger' })
    }
  }

  const handleDeleteRep = async (id: string) => {
    if (!window.confirm('Delete this rep?')) return
    try {
      await deleteRep.mutateAsync(id)
      push({ title: 'Rep deleted', tone: 'success' })
    } catch (error) {
      push({ title: 'Delete failed', description: (error as Error).message, tone: 'danger' })
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await deleteProduct.mutateAsync(id)
      push({ title: 'Product deleted', tone: 'success' })
    } catch (error) {
      push({ title: 'Delete failed', description: (error as Error).message, tone: 'danger' })
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="kicker">Administration</p>
        <h2 className="section-title">Settings</h2>
        <p className="section-subtitle">Manage reps, products, and access controls.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <p className="kicker">Reps</p>
            <h3 className="font-display text-2xl text-white">Manage sales reps</h3>
          </div>
          <div className="flex gap-2">
            <Input
              value={repName}
              onChange={(event) => setRepName(event.target.value)}
              placeholder="Add a rep"
            />
            <Button onClick={handleCreateRep} disabled={createRep.isPending}>
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {repsLoading ? (
              <p className="text-sm text-white/70">Loading reps...</p>
            ) : null}
            {!repsLoading && reps.length === 0 ? (
              <p className="text-sm text-white/70">No reps yet.</p>
            ) : null}
            {reps.map((rep) => (
              <div
                key={rep.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{rep.name}</p>
                  <p className="text-xs text-white/70">{rep.active ? 'Active' : 'Inactive'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleRep(rep.id, rep.active)}
                    disabled={updateRep.isPending}
                  >
                    {rep.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteRep(rep.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="kicker">Products</p>
            <h3 className="font-display text-2xl text-white">Manage catalog</h3>
          </div>
          <div className="flex gap-2">
            <Input
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
              placeholder="Add a product"
            />
            <Button onClick={handleCreateProduct} disabled={createProduct.isPending}>
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {productsLoading ? (
              <p className="text-sm text-white/70">Loading products...</p>
            ) : null}
            {!productsLoading && products.length === 0 ? (
              <p className="text-sm text-white/70">No products yet.</p>
            ) : null}
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{product.name}</p>
                  <p className="text-xs text-white/70">
                    {product.active ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleProduct(product.id, product.active)}
                    disabled={updateProduct.isPending}
                  >
                    {product.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteProduct(product.id)}
                    disabled={deleteProduct.isPending}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Settings
