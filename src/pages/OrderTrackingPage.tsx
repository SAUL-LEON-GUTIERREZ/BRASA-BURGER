import { Check, ChefHat, Clock, MapPin, Receipt, ShoppingBag } from 'lucide-react';
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LimaBranchesMap } from '../components/LimaBranchesMap';
import { buildOrderTimelineSteps, KDS_STATUS_LABELS } from '../services/restaurant.service';
import { useAppStore } from '../store/useAppStore';
import { formatDateTimePE, formatPEN } from '../utils/format';

export const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const orders = useAppStore((s) => s.orders);
  const branches = useAppStore((s) => s.branches);

  const order = orders.find((o) => o.id === orderId);
  const orderBranch = branches.find((b) => b.id === order?.branchId) || branches[0];

  if (!order) {
    return (
      <main className="min-h-[70vh] bg-[#FFF4E3] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md border border-[#181818]/10">
          <h1 className="text-xl font-bold text-[#181818]">Pedido no encontrado</h1>
          <Link to="/menu" className="mt-4 inline-block text-sm font-bold text-[#FF651D] underline">
            Volver a la carta
          </Link>
        </div>
      </main>
    );
  }

  const steps = buildOrderTimelineSteps(order);

  return (
    <main className="brasa-tracking min-h-screen py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
        {/* Status Header */}
        <section className="brasa-tracking-hero rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#FF651D]">Seguimiento en vivo (Simulado)</p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold font-mono tabular-nums">
                Pedido {order.orderNumber} · {KDS_STATUS_LABELS[order.status]}
              </h1>
              <p className="mt-1 text-xs text-[#FFF4E3]/70">
                Registrado el {formatDateTimePE(order.createdAt)} · {order.branchName}
              </p>
            </div>
            <Link
              to="/kds"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-[#FFF4E3] hover:bg-[#FF651D] transition-colors"
            >
              <ChefHat className="w-4 h-4" aria-hidden="true" />
              Ver / actualizar en Cocina (KDS)
            </Link>
          </div>

          {/* Visual Stepper */}
          {order.status === 'cancelado' ? (
            <div className="p-4 rounded-xl bg-[#B91C1C]/20 border border-[#B91C1C] text-sm font-semibold">
              Este pedido fue cancelado en cocina.
            </div>
          ) : (
            <ol className="brasa-tracking-steps">
              {steps.map((step, index) => (
                <li
                  key={step.key}
                  aria-current={step.active ? "step" : undefined}
                  data-status={step.active ? "active" : step.completed ? "done" : "pending"}
                  className={`p-3 rounded-xl border text-xs transition-colors ${
                    step.active
                      ? 'border-[#FF651D] bg-[#FF651D]/15 text-white'
                      : step.completed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-white/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px]">
                      {step.completed ? 'LISTO' : step.active ? 'ACTUAL' : 'PENDIENTE'}
                    </span>
                    {step.completed && <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />}
                  </div>
                  <div className="brasa-step-number">{step.completed ? <Check size={18} aria-hidden="true"/> : index + 1}</div><p className="font-bold leading-snug">{step.label}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Details & Receipt */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <section className="brasa-tracking-panel md:col-span-5 bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#181818]">Datos de entrega</h2>
            <div className="space-y-3 text-sm text-neutral-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF651D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#181818]">
                    {order.deliveryType === 'delivery' ? 'Delivery a domicilio' : 'Recojo en tienda'}
                  </p>
                  <p className="text-xs text-neutral-600 mt-0.5">{order.address}</p>
                  {order.reference && (
                    <p className="text-xs text-neutral-500">Ref: {order.reference}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#FF651D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#181818]">Horario solicitado</p>
                  <p className="text-xs text-neutral-600">{order.scheduledFor}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Receipt className="w-4 h-4 text-[#FF651D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#181818]">Método de pago</p>
                  <p className="text-xs text-neutral-600 uppercase">
                    {order.paymentMethod} · Ref: <span className="font-mono">{order.paymentReference}</span>
                  </p>
                </div>
              </div>
              {order.pointsEarned > 0 && (
                <div className="p-3 rounded-xl bg-[#FFF4E3] text-xs font-semibold text-[#181818]">
                  Sumaste +{order.pointsEarned} puntos Club Brasa con este pedido.
                </div>
              )}
            </div>
          </section>

          <section className="brasa-tracking-panel md:col-span-7 bg-white rounded-2xl border border-[#181818]/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#181818]">Detalle de consumo (Boleta Demo)</h2>
              <span className="font-mono text-xs text-neutral-500">{order.customerName}</span>
            </div>

            <ul className="divide-y divide-[#181818]/8">
              {order.items.map((item, idx) => (
                <li key={`${item.productId}-${idx}`} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-bold text-[#181818]">
                      <span className="font-mono text-[#FF651D] mr-1.5">{item.quantity}x</span>
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">{item.variantName}</p>
                    {item.removedIngredients.length > 0 && (
                      <p className="text-xs text-[#B91C1C]">Sin: {item.removedIngredients.join(', ')}</p>
                    )}
                    {item.addedExtras.length > 0 && (
                      <p className="text-xs text-neutral-600">Extras: {item.addedExtras.join(', ')}</p>
                    )}
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums shrink-0">
                    {formatPEN(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-[#181818]/10 space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPEN(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Descuento</span>
                  <span className="font-mono tabular-nums">-{formatPEN(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Envío</span>
                <span className="font-mono tabular-nums">
                  {order.deliveryFee === 0 ? 'Gratis' : formatPEN(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>IGV (18%)</span>
                <span className="font-mono tabular-nums">{formatPEN(order.igvIncluded)}</span>
              </div>
              <div className="pt-2 border-t border-[#181818]/10 flex justify-between text-base font-extrabold text-[#181818]">
                <span>Total pagado (Demo)</span>
                <span className="font-mono tabular-nums text-[#FF651D]">{formatPEN(order.total)}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#181818] text-white text-xs font-bold hover:bg-[#FF651D] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Hacer otro pedido
              </Link>
            </div>
          </section>
        </div>

        {/* Branch Location Map */}
        {orderBranch && (
          <section className="brasa-tracking-map space-y-2.5">
            <h2 className="text-base font-bold text-[#181818]">
              Ubicación de la sucursal de despacho: {orderBranch.name}
            </h2>
            <ErrorBoundary
              fallback={
                <div className="rounded-2xl bg-white border border-[#181818]/10 p-5 text-sm text-neutral-700">
                  <p className="font-bold text-[#181818]">{orderBranch.name}</p>
                  <p>{orderBranch.address}</p>
                </div>
              }
            >
              <LimaBranchesMap
                branches={[orderBranch]}
                selectedBranch={orderBranch}
                onSelectBranch={() => undefined}
                heightClassName="h-[280px]"
              />
            </ErrorBoundary>
          </section>
        )}
      </div>
    </main>
  );
};
