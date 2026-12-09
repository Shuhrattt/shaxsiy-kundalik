import EmptyState from './EmptyState';

export default function ErrorView({ onRetry }) {
  return (
    <EmptyState
      icon="warning-outline"
      title="Ma'lumotni yuklab bo'lmadi"
      message="Qayta urinib ko'ring. Muammo takrorlansa, ilovani qayta ishga tushiring."
      actionTitle={onRetry ? 'Qayta urinish' : undefined}
      onAction={onRetry}
    />
  );
}
