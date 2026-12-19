import React from 'react';
import UnexpectedErrorIcon from 'components/common/Icons/UnexpectedErrorIcon';
import AccessErrorIcon from 'components/common/Icons/AccessErrorIcon';
import NotFoundErrorIcon from 'components/common/Icons/NotFoundErrorIcon';

export const getErrorInfoByCode = (
  code: number | undefined,
  resourceName?: string
) => {
  switch (code) {
    case 404:
      return {
        title: '未找到资源',
        icon: <NotFoundErrorIcon />,
        text: `找不到 ${resourceName || '资源'} 的相关信息。`,
      };
    case 403:
      return {
        title: '访问被拒绝',
        icon: <AccessErrorIcon />,
        text: '您没有权限查看此页面。',
      };
    case 500:
      return {
        title: '操作异常',
        icon: <UnexpectedErrorIcon />,
        text: '发生意外错误，请稍后重试。',
      };
    default:
      return {
        title: '操作异常',
        icon: <UnexpectedErrorIcon />,
        text: '发生意外错误，请稍后重试。',
      };
  }
};
