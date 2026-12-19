import React from 'react';
import New from 'components/Topics/New/New';
import { Route, Routes } from 'react-router-dom';
import { act, screen } from '@testing-library/react';
import {
  clusterTopicCopyPath,
  clusterTopicNewPath,
  clusterTopicPath,
} from 'lib/paths';
import userEvent from '@testing-library/user-event';
import { render } from 'lib/testHelpers';
import { useCreateTopic } from 'lib/hooks/api/topics';

const clusterName = 'local';
const topicName = 'test-topic';
const minValue = '1';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));
jest.mock('lib/hooks/api/topics', () => ({
  useCreateTopic: jest.fn(),
}));

const renderComponent = (path: string) => {
  render(
    <Routes>
      <Route path={clusterTopicNewPath()} element={<New />} />
      <Route path={clusterTopicCopyPath()} element={<New />} />
      <Route path={clusterTopicPath()} element="New topic path" />
    </Routes>,
    { initialEntries: [path] }
  );
};
const createTopicMock = jest.fn();
describe('New', () => {
  beforeEach(() => {
    (useCreateTopic as jest.Mock).mockImplementation(() => ({
      createResource: createTopicMock,
    }));
  });
  it('checks header for create new', async () => {
    await act(() => {
      renderComponent(clusterTopicNewPath(clusterName));
    });
    expect(screen.getByRole('heading', { name: '创建' })).toBeInTheDocument();
  });

  it('checks header for copy', async () => {
    await act(() => {
      renderComponent(`${clusterTopicCopyPath(clusterName)}?name=test`);
    });
    expect(screen.getByRole('heading', { name: '复制' })).toBeInTheDocument();
  });
  it('validates form', async () => {
    renderComponent(clusterTopicNewPath(clusterName));
    await userEvent.type(screen.getByPlaceholderText('Topic 名称'), topicName);
    await userEvent.clear(screen.getByPlaceholderText('Topic 名称'));
    await userEvent.tab();
    await expect(screen.getByText('请填写 Topic 名称')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('分区数 *'), minValue);
    await userEvent.clear(screen.getByLabelText('分区数 *'));
    await userEvent.tab();
    await expect(screen.getByText('请输入有效的分区数')).toBeInTheDocument();

    expect(createTopicMock).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
  it('validates form invalid name', async () => {
    renderComponent(clusterTopicNewPath(clusterName));
    await userEvent.type(
      screen.getByPlaceholderText('Topic 名称'),
      'Invalid,Name'
    );
    expect(
      screen.getByText('仅允许字母、数字、下划线、横线及句点')
    ).toBeInTheDocument();
  });
  it('submits valid form', async () => {
    renderComponent(clusterTopicNewPath(clusterName));
    await userEvent.type(screen.getByPlaceholderText('Topic 名称'), topicName);
    await userEvent.type(screen.getByLabelText('分区数 *'), minValue);
    await userEvent.click(screen.getByText('创建 Topic'));
    expect(createTopicMock).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenLastCalledWith(`../${topicName}`);
  });
});
