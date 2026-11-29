import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Clock,
  Flame,
  LayoutDashboard,
  PlusCircle,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrasaEmblem } from '../components/BrandLogos';
import {
  KDS_NEXT_ACTION_LABEL,
  KDS_NEXT_STATUS,
  KDS_STATUS_LABELS,
} from '../services/restaurant.service';
import { useAppStore } from '../store/useAppStore';
import type { KdsOrderStatus, OrderPriority } from '../types/domain';
import { formatElapsedTimer, formatPEN, getElapsedMinutes } from '../utils/format';

const ALL_STATUSES: KdsOrderStatus[] = [
  'recibido',
  'confirmado',
  'en_preparacion',
  'listo',
  'en_camino',
  'entregado',
  'cancelado',
];

const ACTIVE_QUEUE_STATUSES: KdsOrderStatus[] = [
  'recibido',
  'confirmado',
  'en_preparacion',
  'listo',
  'en_camino',
];

export const KdsPage: React.FC = () => {
  const orders = useAppStore((s) => s.orders);
  const branches = useAppStore((s) => s.branches);
  const updateOrderStatus = useAppStore((s) => s.updateOrderStatus);
  const updateOrderPriority = useAppStore((s) => s.updateOrderPriority);
  const simulateIncomingOrder = useAppStore((s) => s.simulateIncomingOrder);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [statusFilter, setStatusFilter] = useState<KdsOrderStatus | 'activos' | 'todos'>('activos');
  const [branchFilter, setBranchFilter] = useState<string>('all');

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (branchFilter !== 'all' && order.branchId !== branchFilter) return false;
      if (statusFilter === 'activos') {
        return ACTIVE_QUEUE_STATUSES.includes(order.status);
      }
      if (statusFilter === 'todos') return true;
      return order.status === statusFilter;
    });
  }, [orders, branchFilter, statusFilter]);

  const countsByStatus = useMemo(() => {
    const map: Record<KdsOrderStatus, number> = {
      recibido: 0,
      confirmado: 0,
      en_preparacion: 0,
      listo: 0,
      en_camino: 0,
      entregado: 0,
      cancelado: 0,
    };
    orders.forEach((o) => {
      if (branchFilter === 'all' || o.branchId === branchFilter) {
        map[o.status] += 1;
      }
    });
    return map;
  }, [orders, branchFilter]);

  return (
    <div className="min-h-screen bg-[#111315] text-white flex flex-col">
      {/* KDS Top Bar */}
      <header className="bg-[#181818] border-b border-white/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Tienda
          </Link>
          <div className="h-5 w-px bg-white/15" />
          <div className="flex items-center gap-2.5">
            <BrasaEmblem className="w-8 h-8 shrink-0" />
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              BRASA BURGER · Pantalla de Cocina (KDS)
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            aria-label="Filtrar cocina por sucursal"
            className="rounded-lg bg-[#23262A] border border-white/15 px-3 py-1.5 text-xs font-semibold text-white focus:border-[#FF651D] focus:outline-none cursor-pointer"
          >
            <option value="all">Todas las sucursales</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.district}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => simulateIncomingOrder()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Simular pedido entrante
          </button>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-[#FFF4E3] hover:bg-white/10"
          >
            <LayoutDashboard className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
            Admin Demo
          </Link>
        </div>
      </header>

      {/* Status Filter Strip */}
      <div className="bg-[#181818]/70 border-b border-white/10 px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-thin">
        <button
          type="button"
          onClick={() => setStatusFilter('activos')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
            statusFilter === 'activos'
              ? 'bg-[#FF651D] text-white'
              : 'bg-white/5 text-neutral-300 hover:bg-white/10'
          }`}
        >
          Cola activa (
          {ACTIVE_QUEUE_STATUSES.reduce((acc, st) => acc + countsByStatus[st], 0)})
        </button>

        {ALL_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              statusFilter === st
                ? 'bg-white text-[#181818]'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            {KDS_STATUS_LABELS[st]} ({countsByStatus[st]})
          </button>
        ))}

        <button
          type="button"
          onClick={() => setStatusFilter('todos')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
            statusFilter === 'todos'
              ? 'bg-white text-[#181818]'
              : 'bg-white/5 text-neutral-300 hover:bg-white/10'
          }`}
        >
          Todos ({orders.length})
        </button>
      </div>

      {/* Tickets Grid */}
      <main className="flex-1 p-4 sm:p-6">
        {filteredOrders.length === 0 ? (
          <div className="h-64 rounded-2xl border border-white/10 bg-[#181818] flex flex-col items-center justify-center text-center p-6">
            <Flame className="w-8 h-8 text-[#FF651D] mb-2" aria-hidden="true" />
            <p className="text-base font-bold">No hay comandas en este estado</p>
            <p className="text-xs text-neutral-400 mt-1">
              Usa “Simular pedido entrante” o haz un pedido desde la tienda para verlo aquí al instante.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 items-start">
            {filteredOrders.map((order) => {
              const elapsedMins = getElapsedMinutes(order.createdAt, nowMs);
              const isLate = elapsedMins >= 15 && !['entregado', 'cancelado'].includes(order.status);
              const nextStatus = KDS_NEXT_STATUS[order.status];
              const nextLabel = KDS_NEXT_ACTION_LABEL[order.status];

              const statusColorClass =
                order.status === 'recibido'
                  ? 'border-[#FF651D] bg-[#FF651D]/10'
                  : order.status === 'confirmado'
                  ? 'border-amber-500 bg-amber-500/10'
                  : order.status === 'en_preparacion'
                  ? 'border-sky-500 bg-sky-500/10'
                  : order.status === 'listo'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : order.status === 'en_camino'
                  ? 'border-indigo-400 bg-indigo-500/10'
                  : order.status === 'cancelado'
                  ? 'border-[#B91C1C] bg-[#B91C1C]/10'
                  : 'border-white/15 bg-white/5';

              return (
                <article
                  key={order.id}
                  className={`rounded-xl border ${statusColorClass} bg-[#181818] overflow-hidden flex flex-col`}
                >
                  {/* Ticket Header */}
                  <div className="p-4 border-b border-white/10 flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-lg font-extrabold tabular-nums text-white">
                          {order.orderNumber}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/10 text-[#FFF4E3] uppercase">
                          {order.deliveryType === 'delivery' ? 'Delivery' : 'Recojo'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        {order.branchName.replace('Brasa Burger ', '')} · {order.customerName}
                      </p>
                    </div>

                    <div className="text-right">
                      <div
                        className={`inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums ${
                          isLate ? 'text-[#B91C1C]' : 'text-[#FF651D]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{formatElapsedTimer(order.createdAt, nowMs)}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-neutral-300 mt-0.5">
                        {KDS_STATUS_LABELS[order.status]}
                      </p>
                    </div>
                  </div>

                  {/* Priority & Schedule Bar */}
                  <div className="px-4 py-2 bg-black/25 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="text-neutral-300 truncate">{order.scheduledFor}</span>
                    <select
                      value={order.priority}
                      onChange={(e) =>
                        updateOrderPriority(order.id, e.target.value as OrderPriority)
                      }
                      aria-label={`Prioridad pedido ${order.orderNumber}`}
                      className={`rounded px-2 py-0.5 text-[11px] font-bold bg-[#23262A] border border-white/15 cursor-pointer ${
                        order.priority === 'urgente'
                          ? 'text-[#B91C1C]'
                          : order.priority === 'alta'
                          ? 'text-amber-400'
                          : 'text-neutral-200'
                      }`}
                    >
                      <option value="normal">Prioridad Normal</option>
                      <option value="alta">Prioridad Alta</option>
                      <option value="urgente">Urgente</option>
                    </select>
                  </div>

                  {/* Line Items */}
                  <ul className="p-4 space-y-3 flex-1">
                    {order.items.map((item, idx) => (
                      <li key={`${item.productId}-${idx}`} className="text-sm">
                        <div className="flex items-start gap-2">
                          <span className="font-mono font-extrabold text-[#FF651D] tabular-nums">
                            {item.quantity}x
                          </span>
                          <div className="flex-1">
                            <p className="font-bold text-white leading-snug">{item.name}</p>
                            <p className="text-xs text-neutral-400">{item.variantName}</p>
                            {item.removedIngredients.length > 0 && (
                              <p className="text-xs font-bold text-rose-400 mt-0.5">
                                SIN: {item.removedIngredients.join(', ')}
                              </p>
                            )}
                            {item.addedExtras.length > 0 && (
                              <p className="text-xs font-semibold text-amber-300 mt-0.5">
                                + {item.addedExtras.join(', ')}
                              </p>
                            )}
                            {item.notes && (
                              <p className="text-xs italic text-[#FFF4E3]/80 mt-0.5">
                                Nota: {item.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Action Controls */}
                  <div className="p-3 bg-black/30 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-neutral-400 tabular-nums">
                      {formatPEN(order.total)}
                    </span>
                    <div className="flex items-center gap-2">
                      {!['entregado', 'cancelado'].includes(order.status) && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'cancelado')}
                          title="Cancelar pedido"
                          aria-label={`Cancelar pedido ${order.orderNumber}`}
                          className="p-2 rounded-lg border border-white/15 text-neutral-400 hover:text-rose-400 hover:border-rose-400/50 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      {nextStatus && nextLabel && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, nextStatus)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF651D] text-white text-xs font-bold hover:bg-[#e55615] transition-colors cursor-pointer"
                        >
                          <span>{nextLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
