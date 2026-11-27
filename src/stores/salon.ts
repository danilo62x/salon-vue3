import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  APPOINTMENTS,
  CLIENTS,
  COMMANDS,
  PRODUCTS,
  PROFESSIONALS,
  SERVICES,
  serviceImage,
} from '@/data/mock'
import type {
  Appointment,
  AppointmentStatus,
  Client,
  Command,
  CommandItem,
  CommandItemKind,
  PaymentMethod,
  Product,
  Professional,
  Service,
} from '@/data/types'

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const round = (n: number) => Math.round(n * 100) / 100

function recompute(items: CommandItem[], discount: number): number {
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0)
  return Math.max(0, round(sub - discount))
}

let idSeq = 6000
const nextId = () => ++idSeq
let cmdSeq = 9100
let lineSeq = 7000

export const useSalonStore = defineStore(
  'sl-salon',
  () => {
    const services = ref<Service[]>(SERVICES)
    const professionals = ref<Professional[]>(PROFESSIONALS)
    const products = ref<Product[]>(PRODUCTS)
    const appointments = ref<Appointment[]>(APPOINTMENTS)
    const commands = ref<Command[]>(COMMANDS)
    const clients = ref<Client[]>(CLIENTS)

    // ---- Services ----
    function addService(s: Omit<Service, 'id' | 'slug' | 'photo'> & { photo?: string }): Service {
      const id = nextId()
      const service: Service = {
        ...s,
        id,
        slug: `${slugify(s.name)}-${id}`,
        photo: s.photo ?? serviceImage(`${id}`),
      }
      services.value = [service, ...services.value]
      return service
    }
    function updateService(id: number, patch: Partial<Service>) {
      services.value = services.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }
    function toggleServiceActive(id: number) {
      services.value = services.value.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    }

    // ---- Professionals ----
    function addProfessional(p: Omit<Professional, 'id' | 'slug'>): Professional {
      const id = nextId()
      const pro: Professional = { ...p, id, slug: `${slugify(p.name)}-${id}` }
      professionals.value = [pro, ...professionals.value]
      return pro
    }
    function updateProfessional(id: number, patch: Partial<Professional>) {
      professionals.value = professionals.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }

    // ---- Clients ----
    function addClient(c: Omit<Client, 'id' | 'avatar' | 'since' | 'points'> & { avatar?: string }): Client {
      const id = nextId()
      const client: Client = {
        ...c,
        id,
        avatar: c.avatar ?? `https://images.unsplash.com/photo-${'1500648767791-00dcc994a43e,1494790108377-be9c29b29330,1507003211169-0a1dd7228f2d,1438761681033-6461ffad8d80,1633332755192-727a05c4013d,1573496359142-b8d87734a5a2'.split(',')[id % 6]}?w=120&h=120&fit=crop&q=70&auto=format`,
        since: new Date().toISOString().slice(0, 10),
        points: 0,
      }
      clients.value = [client, ...clients.value]
      return client
    }
    function updateClient(id: number, patch: Partial<Client>) {
      clients.value = clients.value.map((c) => (c.id === id ? { ...c, ...patch } : c))
    }

    // ---- Appointments ----
    function bookAppointment(a: Omit<Appointment, 'id'>): Appointment {
      const id = nextId()
      const appointment: Appointment = { commandId: null, ...a, id }
      appointments.value = [appointment, ...appointments.value]
      return appointment
    }
    function updateAppointment(id: number, patch: Partial<Appointment>) {
      appointments.value = appointments.value.map((a) => (a.id === id ? { ...a, ...patch } : a))
    }
    function setAppointmentStatus(id: number, status: AppointmentStatus) {
      appointments.value = appointments.value.map((a) => (a.id === id ? { ...a, status } : a))
    }
    function removeAppointment(id: number) {
      appointments.value = appointments.value.filter((a) => a.id !== id)
    }

    // ---- Commands (comandas) ----
    function openCommand(clientId: number, professionalId: number, appointmentId: number | null = null): Command {
      const id = ++cmdSeq
      const command: Command = {
        id,
        code: `C-${String(id).padStart(6, '0')}`,
        clientId,
        professionalId,
        items: [],
        status: 'aberta',
        discount: 0,
        total: 0,
        payment: null,
        appointmentId,
        openedAt: new Date().toISOString(),
        closedAt: null,
      }
      commands.value = [command, ...commands.value]
      if (appointmentId) {
        appointments.value = appointments.value.map((a) =>
          a.id === appointmentId ? { ...a, commandId: id, status: 'em_atendimento' as AppointmentStatus } : a
        )
      }
      return command
    }

    function addCommandItem(commandId: number, kind: CommandItemKind, refId: number, qty = 1) {
      let name = ''
      let price = 0
      let professionalId: number | null = null
      if (kind === 'servico') {
        const svc = services.value.find((s) => s.id === refId)
        if (!svc) return
        name = svc.name
        price = svc.price
        const cmd = commands.value.find((c) => c.id === commandId)
        professionalId = cmd?.professionalId ?? null
      } else {
        const p = products.value.find((pr) => pr.id === refId)
        if (!p) return
        name = p.name
        price = p.price
      }
      commands.value = commands.value.map((c) => {
        if (c.id !== commandId) return c
        const existing = c.items.find((i) => i.kind === kind && i.refId === refId)
        let items: CommandItem[]
        if (existing) {
          items = c.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + qty } : i))
        } else {
          items = [...c.items, { id: ++lineSeq, kind, refId, name, price, qty, professionalId }]
        }
        return { ...c, items, total: recompute(items, c.discount) }
      })
    }
    function removeCommandItem(commandId: number, itemId: number) {
      commands.value = commands.value.map((c) => {
        if (c.id !== commandId) return c
        const items = c.items.filter((i) => i.id !== itemId)
        return { ...c, items, total: recompute(items, c.discount) }
      })
    }
    function setCommandItemQty(commandId: number, itemId: number, qty: number) {
      commands.value = commands.value.map((c) => {
        if (c.id !== commandId) return c
        const items = c.items.map((i) => (i.id === itemId ? { ...i, qty: Math.max(1, qty) } : i))
        return { ...c, items, total: recompute(items, c.discount) }
      })
    }
    function setCommandDiscount(commandId: number, discount: number) {
      commands.value = commands.value.map((c) => {
        if (c.id !== commandId) return c
        const sub = c.items.reduce((s, i) => s + i.price * i.qty, 0)
        const d = Math.max(0, Math.min(sub, round(discount)))
        return { ...c, discount: d, total: recompute(c.items, d) }
      })
    }

    function closeCommand(commandId: number, payment: PaymentMethod): Command | undefined {
      const cmd = commands.value.find((c) => c.id === commandId)
      if (!cmd || cmd.status === 'fechada') return cmd
      const closed: Command = {
        ...cmd,
        status: 'fechada',
        payment,
        closedAt: new Date().toISOString(),
      }
      // decrement stock for products, complete the linked appointment,
      // and award loyalty points (1 pt per R$10 spent).
      products.value = products.value.map((p) => {
        const line = cmd.items.find((i) => i.kind === 'produto' && i.refId === p.id)
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
      })
      if (cmd.appointmentId) {
        appointments.value = appointments.value.map((a) =>
          a.id === cmd.appointmentId ? { ...a, status: 'concluido' as AppointmentStatus } : a
        )
      }
      const earned = Math.floor(closed.total / 10)
      clients.value = clients.value.map((c) =>
        c.id === cmd.clientId ? { ...c, points: c.points + earned } : c
      )
      commands.value = commands.value.map((c) => (c.id === commandId ? closed : c))
      return closed
    }

    function reset() {
      services.value = SERVICES
      professionals.value = PROFESSIONALS
      products.value = PRODUCTS
      appointments.value = APPOINTMENTS
      commands.value = COMMANDS
      clients.value = CLIENTS
    }

    return {
      services,
      professionals,
      products,
      appointments,
      commands,
      clients,
      addService,
      updateService,
      toggleServiceActive,
      addProfessional,
      updateProfessional,
      addClient,
      updateClient,
      bookAppointment,
      updateAppointment,
      setAppointmentStatus,
      removeAppointment,
      openCommand,
      addCommandItem,
      removeCommandItem,
      setCommandItemQty,
      setCommandDiscount,
      closeCommand,
      reset,
    }
  },
  {
    persist: {
      key: 'sl-salon',
      pick: ['services', 'professionals', 'products', 'appointments', 'commands', 'clients'],
    },
  }
)

export { serviceImage }
