import { useState } from 'react';
import styles from '../../styles/PlanSelector.module.css';

export default function PlanSelector({ selectedPlan, onPlanChange, priceFullPlan = 15000 }) {
  const [hoveredPlan, setHoveredPlan] = useState(null);

  const plans = {
    free: {
      name: 'Versión Gratuita',
      duration: '7 días',
      price: 'Gratis',
      features: [
        'Creación de tienda digital gratuita con 7 días de duración',
        'Sin necesidad de ingresar datos de tarjeta, ni pagos por adelantado',
        'Sin posibilidad de renovar (debe actualizar a Full)',
        'Hasta 3 cards máximo con los productos que desees (podés editarlas las veces que desees)',
        'Hasta 3 fotos ilustrativas por card (opcionales)',
        'Links de redes sociales: Facebook, Instagram, WhatsApp',
        '⚠️ Al vencer el período gratuito, si no pasas al plan full, la tienda y cards serán eliminados'
      ],
      icon: '🎁',
      badge: 'Prueba'
    },
    full: {
      name: 'Versión Full',
      duration: '30 días',
      price: `$${priceFullPlan.toLocaleString('es-AR')}`,
      features: [
        'Tienda digital por 30 días completos',
        'Abonás por transferencia con la billetera virtual que más te guste',
        'Podés renovar el servicio en cualquier momento',
        'Hasta 10 cards máximo para tus productos (podés editarlas las veces que desees)',
        'Hasta 3 fotos ilustrativas por card (opcionales)',
        'Links de redes sociales: Facebook, Instagram, WhatsApp',
        'Soporte prioritario ante cualquier eventualidad',
        '⚠️Si se te venció el plan y no renovaste, tenés 5 días extras más para renovar, antes de que la tienda y las cards se eliminen'
      ],
      icon: '⭐',
      badge: 'Recomendado'
    }
  };

  return (
    <div className={styles.planSelectorContainer}>
      <h2 className={styles.title}>Selecciona tu plan</h2>
      <p className={styles.subtitle}>Elige el plan que mejor se adapte a tus necesidades</p>

      <div className={styles.plansGrid}>
        {Object.entries(plans).map(([key, plan]) => (
          <div
            key={key}
            className={`${styles.planCard} ${selectedPlan === key ? styles.selected : ''} ${hoveredPlan === key ? styles.hovered : ''}`}
            onClick={() => onPlanChange(key)}
            onMouseEnter={() => setHoveredPlan(key)}
            onMouseLeave={() => setHoveredPlan(null)}
          >
            {key === 'full' && (
              <div className={styles.recommendedBadge}>
                {plan.badge}
              </div>
            )}

            <div className={styles.planHeader}>
              <span className={styles.planIcon}>{plan.icon}</span>
              <h3 className={styles.planName}>{plan.name}</h3>
              <p className={styles.planDuration}>{plan.duration}</p>
            </div>

            <div className={styles.planPrice}>
              <span className={styles.price}>{plan.price}</span>
            </div>

            <ul className={styles.featuresList}>
              {plan.features.map((feature, index) => (
                <li key={index} className={styles.feature}>
                  <span className={styles.checkIcon}>
                    {feature.startsWith('⚠️') ? '⚠️' : '✓'}
                  </span>
                  <span>{feature.replace('⚠️', '').trim()}</span>
                </li>
              ))}
            </ul>

            <div className={styles.selectButton}>
              {selectedPlan === key ? (
                <span className={styles.selectedText}>✓ Seleccionado</span>
              ) : (
                <span className={styles.selectText}>Seleccionar</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}