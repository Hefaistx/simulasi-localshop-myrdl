import { TaskDetailScreen } from '../../../components/TaskDetailScreen';

export default function EtalaseDetailPage({ params }: { params: { id: string } }) {
  return <TaskDetailScreen role="hk" taskId={params.id} />;
}
