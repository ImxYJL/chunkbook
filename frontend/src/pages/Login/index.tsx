import { type SubmitEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { FormError } from '@/components/common/FormError';
import { TextField } from '@/components/common/TextField';
import { PAGE_PATH } from '@/constants/paths';
import { useLogin } from '@/queries/authQueries';
import { getFieldErrorMessage } from '@/utils/error';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: login, isPending, error, reset: resetError } = useLogin();

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    login({ email, password });
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={resetError}
      noValidate
      className="flex flex-col gap-4"
    >
      <TextField
        label="이메일"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        errorMessage={getFieldErrorMessage(error, 'email')}
      />
      <TextField
        label="비밀번호"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        errorMessage={getFieldErrorMessage(error, 'password')}
      />
      <FormError error={error} />
      <Button type="submit" disabled={isPending} className="mt-2">
        로그인
      </Button>
      <Link
        to={PAGE_PATH.signup}
        className="flex min-h-11 items-center self-center px-3 text-[15px] text-muted"
      >
        회원가입
      </Link>
    </form>
  );
};
