import React from 'react';
import Edit from 'components/Topics/Topic/Edit/Edit';
import { screen } from '@testing-library/react';
import { render, WithRoute } from 'lib/testHelpers';
import userEvent from '@testing-library/user-event';
import { clusterTopicEditPath } from 'lib/paths';
import {
  useTopicConfig,
  useTopicDetails,
  useUpdateTopic,
} from 'lib/hooks/api/topics';
import { internalTopicPayload, topicConfigPayload } from 'lib/fixtures/topics';

const clusterName = 'testCluster';
const topicName = 'testTopic';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('components/Topics/Topic/Edit/DangerZone/DangerZone', () => () => (
  <>DangerZone</>
));

jest.mock('lib/hooks/api/topics', () => ({
  useTopicDetails: jest.fn(),
  useTopicConfig: jest.fn(),
  useUpdateTopic: jest.fn(),
}));

const updateTopicMock = jest.fn();
const refetch = jest.fn();

const renderComponent = () => {
  const path = clusterTopicEditPath(clusterName, topicName);
  return render(
    <WithRoute path={clusterTopicEditPath()}>
      <Edit />
    </WithRoute>,
    { initialEntries: [path] }
  );
};

describe('Edit Component', () => {
  beforeEach(() => {
    updateTopicMock.mockClear();
    refetch.mockResolvedValue({ data: topicConfigPayload });
    (useTopicDetails as jest.Mock).mockImplementation(() => ({
      data: internalTopicPayload,
    }));
    (useTopicConfig as jest.Mock).mockImplementation(() => ({
      data: topicConfigPayload,
      refetch,
    }));
    (useUpdateTopic as jest.Mock).mockImplementation(() => ({
      isLoading: false,
      mutateAsync: updateTopicMock,
    }));
    renderComponent();
  });

  it('renders DangerZone component', () => {
    expect(screen.getByText(`DangerZone`)).toBeInTheDocument();
  });

  it.each([
    [undefined, '无法核对最新配置'],
    [[{ ...topicConfigPayload[0], value: 'gzip' }], '编辑期间动态配置已变更'],
  ] as const)(
    'blocks saving when the latest overrides are missing or changed (%j)',
    async (data, message) => {
      refetch.mockResolvedValueOnce({ data });
      await userEvent.type(
        screen.getByRole('spinbutton', { name: '最小同步副本数' }),
        '1'
      );
      await userEvent.click(screen.getByRole('button', { name: '更新 Topic' }));
      expect(await screen.findByText(new RegExp(message))).toBeVisible();
      expect(updateTopicMock).not.toHaveBeenCalled();
    }
  );

  it('submits form correctly', async () => {
    const btn = screen.getAllByText(/更新 Topic/i)[0];
    const field = screen.getByRole('spinbutton', {
      name: '最小同步副本数',
    });
    await userEvent.type(field, '1');
    await userEvent.click(btn);
    expect(updateTopicMock).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('../');
  });
});
