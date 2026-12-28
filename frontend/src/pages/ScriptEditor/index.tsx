import { useParams } from 'react-router';
import { useScriptForEdit } from '@/queries/scriptQueries';
import { ScriptForm } from './components/ScriptForm';

export const ScriptNewPage = () => <ScriptForm />;

export const ScriptEditPage = () => {
  const { data: script } = useScriptForEdit(Number(useParams().id));

  return script && <ScriptForm script={script} />;
};
