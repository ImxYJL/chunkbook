import { type SubmitEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { FormError } from '@/components/common/FormError';
import { TextField } from '@/components/common/TextField';
import { PAGE_PATH } from '@/constants/paths';
import { useSignup } from '@/queries/authQueries';
import { getFieldErrorMessage } from '@/utils/error';

export const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: signup, isPending, error, reset: resetError } = useSignup();

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    signup({ name, email, password });
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={resetError}
      noValidate
      className="flex flex-col gap-4"
    >
      <TextField
        label="이름"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        errorMessage={getFieldErrorMessage(error, 'name')}
      />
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
        autoComplete="new-password"
        hint="8자 이상"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        errorMessage={getFieldErrorMessage(error, 'password')}
      />
      <FormError error={error} />
      <Button type="submit" disabled={isPending} className="mt-2">
        가입하기
      </Button>
      <Link
        to={PAGE_PATH.login}
        className="flex min-h-11 items-center self-center px-3 text-[15px] text-muted"
      >
        로그인
      </Link>
    </form>
  );
};
