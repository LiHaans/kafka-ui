import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { render } from 'lib/testHelpers';
import { Route, Routes } from 'react-router-dom';
import BasicSignIn from 'components/AuthPage/SignIn/BasicSignIn/BasicSignIn';

function submitWithRedirect(infoUrl: string) {
  const redirect = new Response(null);
  Object.defineProperty(redirect, 'status', { value: 0 });
  Object.defineProperty(redirect, 'type', { value: 'opaqueredirect' });
  const info = new Response('{}');
  Object.defineProperty(info, 'url', { value: infoUrl });
  const request = jest
    .spyOn(window, 'fetch')
    .mockResolvedValueOnce(redirect)
    .mockResolvedValueOnce(info);
  render(
    <Routes>
      <Route path="/login" element={<BasicSignIn />} />
      <Route path="/" element={<div>集群概览</div>} />
    </Routes>,
    { initialEntries: ['/login'] }
  );
  fireEvent.submit(screen.getByRole('button', { name: '登录' }));
  return request;
}

afterEach(() => jest.restoreAllMocks());

it('checks the authenticated session without following a stale saved URL', async () => {
  const request = submitWithRedirect('https://example.org/api/info');
  expect(await screen.findByText('集群概览')).toBeInTheDocument();
  expect(request).toHaveBeenNthCalledWith(
    1,
    '/login',
    expect.objectContaining({ redirect: 'manual' })
  );
  expect(request).toHaveBeenNthCalledWith(
    2,
    '/api/info',
    expect.objectContaining({ cache: 'no-store' })
  );
});

it('keeps the form visible if the session check returns the login page', async () => {
  submitWithRedirect('https://example.org/login?error');
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '用户名或密码错误'
  );
  expect(screen.queryByText('集群概览')).not.toBeInTheDocument();
});
