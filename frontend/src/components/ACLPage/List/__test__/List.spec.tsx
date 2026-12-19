import React from 'react';
import { render, WithRoute } from 'lib/testHelpers';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { clusterACLPath } from 'lib/paths';
import ClusterContext, {
  initialValue,
} from 'components/contexts/ClusterContext';
import ACList from 'components/ACLPage/List/List';
import * as aclHooks from 'lib/hooks/api/acl';
import { aclPayload } from 'lib/fixtures/acls';

jest.mock('components/common/ParameterHelp/ParameterHelp', () => () => null);

jest.mock('lib/hooks/api/acl', () => ({
  ...jest.requireActual('lib/hooks/api/acl'),
  useAcls: jest.fn(),
  checkEditCapability: jest.fn(),
  transport: { read: jest.fn(), write: jest.fn() },
}));

describe('ACLList Component', () => {
  const clusterName = 'local';
  const renderComponent = (editable = false) =>
    render(
      <WithRoute path={clusterACLPath()}>
        <ClusterContext.Provider
          value={{ ...initialValue, hasAclEditConfigured: editable }}
        >
          <ACList />
        </ClusterContext.Provider>
      </WithRoute>,
      { initialEntries: [clusterACLPath(clusterName)] }
    );

  beforeEach(() => localStorage.clear());
  const click = (name: string | RegExp) => {
    fireEvent.click(screen.getByRole('button', { name }));
  };

  it('commits, edits and removes individual records, respecting IME and multiline paste', async () => {
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ data: [] });
    renderComponent(true);
    click('新增授权');
    const subject = screen.getByLabelText('授权主体');
    await userEvent.type(subject, 'alice{Enter}User:alice{Enter}');
    expect(screen.getAllByText('User:alice')).toHaveLength(1);
    click('编辑 User:alice');
    await userEvent.clear(subject);
    await userEvent.type(subject, 'bob{Enter}');
    expect(screen.getByText('User:bob')).toBeVisible();
    const names = screen.getByLabelText('资源名');
    await userEvent.type(names, 'one');
    fireEvent.keyDown(names, { key: 'Enter', isComposing: true });
    expect(names).toHaveValue('one');
    await userEvent.keyboard('{Enter}');
    fireEvent.paste(names, {
      clipboardData: { getData: () => 'two\r\nthree\none' },
    });
    click('移除 two');
    click('编辑 three');
    await userEvent.clear(names);
    await userEvent.type(names, 'four{Escape}');
    expect(screen.getByText('three')).toBeInTheDocument();
    expect(screen.queryByText('two')).not.toBeInTheDocument();
    click('全部');
    await userEvent.click(screen.getByRole('checkbox', { name: /读取.*READ/ }));
    expect(screen.getByText('新增 2')).toBeVisible();
  });

  it('saves edited ACLs with a single click and verifies the result', async () => {
    const item = { ...aclPayload[0], principal: 'User:alice' };
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ data: [item] });
    (aclHooks.transport.read as jest.Mock)
      .mockResolvedValueOnce([item])
      .mockResolvedValueOnce([]);
    renderComponent(true);
    click('编辑权限');
    await userEvent.click(screen.getByRole('checkbox', { name: /读取.*READ/ }));
    click('保存更改');
    expect(await screen.findByText('提交结果')).toBeVisible();
    expect(aclHooks.checkEditCapability).toHaveBeenCalledWith(clusterName);
    expect(aclHooks.transport.write).toHaveBeenCalledWith(
      clusterName,
      item,
      true
    );
    expect(aclHooks.transport.write).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('persists template changes, applies a template, and removes it without writing ACLs', async () => {
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ data: [] });
    const view = renderComponent(true);
    click(/授权模板/);
    click('新增模板');
    click('保存模板');
    expect(screen.getByRole('alert')).toHaveTextContent('请填写模板名称');
    fireEvent.change(screen.getByLabelText('模板名称'), {
      target: { value: 'audit' },
    });
    await userEvent.type(screen.getByLabelText('资源名'), 'logs{Enter}');
    await userEvent.click(screen.getByRole('checkbox', { name: /读取.*READ/ }));
    click('保存模板');
    click('编辑模板 audit');
    fireEvent.change(screen.getByLabelText('模板名称'), {
      target: { value: 'audit-v2' },
    });
    click('保存模板');
    view.unmount();
    const next = renderComponent(true);
    click(/授权模板/);
    click('使用模板 audit-v2');
    expect(screen.getByText('logs')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /读取.*READ/ })).toBeChecked();
    next.unmount();
    renderComponent(true);
    click(/授权模板/);
    click('删除模板 audit-v2');
    click('确认');
    expect(screen.queryByText('audit-v2')).not.toBeInTheDocument();
    expect(aclHooks.transport.write).not.toHaveBeenCalled();
  });

  it('shows the loading and empty states', () => {
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ isPending: true });
    const view = renderComponent();
    expect(screen.getByRole('status')).toHaveTextContent('正在读取授权规则');
    view.unmount();
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ data: [] });
    renderComponent(true);
    expect(screen.getByText('暂无 ACL 规则')).toBeVisible();
    expect(screen.getByRole('button', { name: '输入主体授权' })).toBeEnabled();
  });

  it('previews exact revocation after unchecking the last original operation', async () => {
    (aclHooks.useAcls as jest.Mock).mockReturnValue({
      data: [{ ...aclPayload[0], principal: 'User:alice' }],
    });
    renderComponent(true);
    await userEvent.click(screen.getByRole('button', { name: '编辑权限' }));
    await userEvent.click(screen.getByRole('checkbox', { name: /读取.*READ/ }));
    expect(screen.getByText(/已清空操作/)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: '预览变更' }));
    expect(
      screen.getByRole('button', { name: '提交变更（新增 0，删除 1）' })
    ).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: '返回修改' }));
    expect(
      screen.getByRole('checkbox', { name: /读取.*READ/ })
    ).not.toBeChecked();
  });

  it('protects checked operations when switching templates before filling names', async () => {
    (aclHooks.useAcls as jest.Mock).mockReturnValue({ data: [] });
    renderComponent(true);
    await userEvent.click(screen.getByRole('button', { name: '新增授权' }));
    await userEvent.click(
      screen.getByRole('checkbox', { name: /写入.*WRITE/ })
    );
    await userEvent.selectOptions(screen.getByLabelText('授权模板'), 'consume');
    expect(screen.getByRole('dialog')).toHaveTextContent('切换模板会替换');
  });

  it('lists principals and opens rule matrix', async () => {
    (aclHooks.useAcls as jest.Mock).mockImplementation(() => ({
      data: aclPayload,
      isSuccess: true,
      refetch: jest.fn(),
    }));
    renderComponent();
    expect(screen.getByText('ACL 授权')).toBeInTheDocument();
    expect(screen.getByText('只读')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: '新增授权' })
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /User 2/ }));
    expect(screen.getByText('Topic · 前缀匹配')).toBeInTheDocument();
    expect(screen.getByText(/权限矩阵/)).toBeInTheDocument();
  });
});
