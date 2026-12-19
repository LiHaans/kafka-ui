import { errorMessage } from 'lib/zhCN/errors';
import React from 'react';
import Alert from 'components/common/Alert/Alert';
import toast, { ToastType } from 'react-hot-toast';
import { ErrorResponse } from 'generated-sources';

export interface ServerResponse {
  status?: number;
  code?: number;
  requestId?: string;
  statusText: string;
  url?: string;
  message?: ErrorResponse['message'];
}
export type ToastTypes = ToastType | 'warning';

export const getResponse = async (error: unknown): Promise<ServerResponse> => {
  const raw = (error as { response?: Response })?.response ?? error;
  const response =
    typeof Response !== 'undefined' && raw instanceof Response
      ? raw
      : undefined;
  let body = raw as Partial<ServerResponse>;
  if (response) {
    try {
      body = await response.clone().json();
    } catch {
      // The body may have been consumed already, or be an HTML gateway error.
      body = {};
    }
  }
  const status = response?.status ?? body?.status;
  const message = errorMessage(body?.code, status, body?.requestId);
  return {
    status,
    code: body?.code,
    requestId: body?.requestId,
    statusText: message,
    message,
    url: response?.url ?? body?.url,
  };
};

export const apiFetch = async <T,>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (e) {
    throw await getResponse(e);
  }
};

interface AlertOptions {
  id?: string;
  title?: string;
  message: React.ReactNode;
}

export const showAlert = (
  type: ToastTypes,
  { title, message, id }: AlertOptions
) => {
  toast.custom(
    (t) => (
      <Alert
        title={title || ''}
        type={type}
        message={message}
        onDissmiss={() => toast.remove(t.id)}
      />
    ),
    { id }
  );
};

export const showSuccessAlert = (options: AlertOptions) => {
  showAlert('success', {
    ...options,
    title: options.title || '成功',
  });
};

export const showServerError = async (
  error: unknown,
  options?: AlertOptions
) => {
  const { message, url } = await getResponse(error);
  showAlert('error', {
    id: url || 'server-error',
    title: '操作失败',
    message,
    ...options,
  });
};
