import { TaskDetailScreen } from '../../../components/TaskDetailScreen';

export default function JastipDetailPage({ params }: { params: { id: string } }) {
  return <TaskDetailScreen role="runner" taskId={params.id} />;
}
