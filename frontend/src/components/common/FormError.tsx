import { getErrorMessage, hasFieldErrors } from '@/utils/error';

type FormErrorProps = {
  error: unknown;
};

/** 폼 전체에 대한 에러. 어느 칸이 틀렸는지 알 수 있는 에러는 그 칸(TextField) 아래에 보여 준다. */
export const FormError = ({ error }: FormErrorProps) => {
  if (!error || hasFieldErrors(error)) return null;

  return (
    <p role="alert" className="text-sm text-danger">
      {getErrorMessage(error)}
    </p>
  );
};
