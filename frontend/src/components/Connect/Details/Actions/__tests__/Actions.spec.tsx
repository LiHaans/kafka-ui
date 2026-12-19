import React from 'react';
import { render, WithRoute } from 'lib/testHelpers';
import { clusterConnectConnectorPath } from 'lib/paths';
import Actions from 'components/Connect/Details/Actions/Actions';
import { Connector, ConnectorAction, ConnectorState } from 'generated-sources';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  useConnector,
  useUpdateConnectorState,
} from 'lib/hooks/api/kafkaConnect';
import { connector } from 'lib/fixtures/kafkaConnect';

function setConnectorStatus(con: Connector, state: ConnectorState) {
  return {
    ...con,
    status: {
      ...con,
      state,
    },
  };
}

const mockHistoryPush = jest.fn();
const deleteConnector = jest.fn();
const resetConnectorOffsets = jest.fn();
const cancelMock = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockHistoryPush,
}));

jest.mock('lib/hooks/api/kafkaConnect', () => ({
  useConnector: jest.fn(),
  useDeleteConnector: jest.fn(),
  useUpdateConnectorState: jest.fn(),
  useResetConnectorOffsets: jest.fn(),
}));

const expectActionButtonsExists = () => {
  expect(screen.getByText('重启连接器')).toBeInTheDocument();
  expect(screen.getByText('重启所有任务')).toBeInTheDocument();
  expect(screen.getByText('重启失败的任务')).toBeInTheDocument();
  expect(screen.getByText('重置 Offset')).toBeInTheDocument();
  expect(screen.getByText('删除')).toBeInTheDocument();
};
const afterClickDropDownButton = async () => {
  const dropDownButton = screen.getAllByRole('button');
  await userEvent.click(dropDownButton[1]);
};
const afterClickRestartButton = async () => {
  const dropDownButton = screen.getByText('重启');
  await userEvent.click(dropDownButton);
};
describe('Actions', () => {
  afterEach(() => {
    mockHistoryPush.mockClear();
    deleteConnector.mockClear();
    cancelMock.mockClear();
    resetConnectorOffsets.mockClear();
  });

  describe('view', () => {
    const route = clusterConnectConnectorPath();
    const path = clusterConnectConnectorPath(
      'myCluster',
      'myConnect',
      'myConnector'
    );

    const renderComponent = () =>
      render(
        <WithRoute path={route}>
          <Actions />
        </WithRoute>,
        { initialEntries: [path] }
      );

    it('renders buttons when paused', async () => {
      (useConnector as jest.Mock).mockImplementation(() => ({
        data: setConnectorStatus(connector, ConnectorState.PAUSED),
      }));
      renderComponent();
      await afterClickRestartButton();
      expect(screen.getAllByRole('menuitem').length).toEqual(4);
      expect(screen.getByText('恢复')).toBeInTheDocument();
      expect(screen.queryByText('暂停')).not.toBeInTheDocument();
      expect(screen.queryByText('停止')).not.toBeInTheDocument();
      await afterClickDropDownButton();
      expect(screen.getByText('重置 Offset')).toBeInTheDocument();
      expect(
        screen.getByRole('menuitem', { name: '重置 Offset' })
      ).toHaveAttribute('aria-disabled');
      expectActionButtonsExists();
    });

    it('renders buttons when stopped', async () => {
      (useConnector as jest.Mock).mockImplementation(() => ({
        data: setConnectorStatus(connector, ConnectorState.STOPPED),
      }));
      renderComponent();
      await afterClickRestartButton();
      expect(screen.getAllByRole('menuitem').length).toEqual(4);
      expect(screen.getByText('恢复')).toBeInTheDocument();
      expect(screen.queryByText('暂停')).not.toBeInTheDocument();
      expect(screen.queryByText('停止')).not.toBeInTheDocument();
      await afterClickDropDownButton();
      expect(screen.getByText('重置 Offset')).toBeInTheDocument();
      expect(
        screen.getByRole('menuitem', { name: '重置 Offset' })
      ).not.toHaveAttribute('aria-disabled');
      expectActionButtonsExists();
    });

    it('renders buttons when failed', async () => {
      (useConnector as jest.Mock).mockImplementation(() => ({
        data: setConnectorStatus(connector, ConnectorState.FAILED),
      }));
      renderComponent();
      await afterClickRestartButton();
      expect(screen.getAllByRole('menuitem').length).toEqual(3);
      expect(screen.queryByText('恢复')).not.toBeInTheDocument();
      expect(screen.queryByText('暂停')).not.toBeInTheDocument();
      expect(screen.queryByText('停止')).not.toBeInTheDocument();
      await afterClickDropDownButton();
      expect(screen.getByText('重置 Offset')).toBeInTheDocument();
      expect(
        screen.getByRole('menuitem', { name: '重置 Offset' })
      ).toHaveAttribute('aria-disabled');
      expectActionButtonsExists();
    });

    it('renders buttons when unassigned', async () => {
      (useConnector as jest.Mock).mockImplementation(() => ({
        data: setConnectorStatus(connector, ConnectorState.UNASSIGNED),
      }));
      renderComponent();
      await afterClickRestartButton();
      expect(screen.getAllByRole('menuitem').length).toEqual(3);
      expect(screen.queryByText('恢复')).not.toBeInTheDocument();
      expect(screen.queryByText('暂停')).not.toBeInTheDocument();
      expect(screen.queryByText('停止')).not.toBeInTheDocument();
      await afterClickDropDownButton();
      expect(screen.getByText('重置 Offset')).toBeInTheDocument();
      expect(
        screen.getByRole('menuitem', { name: '重置 Offset' })
      ).toHaveAttribute('aria-disabled');
      expectActionButtonsExists();
    });

    it('renders buttons when running connector action', async () => {
      (useConnector as jest.Mock).mockImplementation(() => ({
        data: setConnectorStatus(connector, ConnectorState.RUNNING),
      }));
      renderComponent();
      await afterClickRestartButton();
      expect(screen.getAllByRole('menuitem').length).toEqual(5);
      expect(screen.queryByText('恢复')).not.toBeInTheDocument();
      expect(screen.getByText('暂停')).toBeInTheDocument();
      expect(screen.getByText('停止')).toBeInTheDocument();
      await afterClickDropDownButton();
      expect(screen.getByText('重置 Offset')).toBeInTheDocument();
      expect(
        screen.getByRole('menuitem', { name: '重置 Offset' })
      ).toHaveAttribute('aria-disabled');
      expectActionButtonsExists();
    });

    describe('mutations', () => {
      beforeEach(() => {
        (useConnector as jest.Mock).mockImplementation(() => ({
          data: setConnectorStatus(connector, ConnectorState.RUNNING),
        }));
      });

      it('opens confirmation modal when delete button clicked', async () => {
        renderComponent();
        await afterClickDropDownButton();
        await waitFor(async () =>
          userEvent.click(screen.getByRole('menuitem', { name: '删除' }))
        );
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      it('opens confirmation modal when reset offsets button clicked on a STOPPED connector', async () => {
        (useConnector as jest.Mock).mockImplementation(() => ({
          data: setConnectorStatus(connector, ConnectorState.STOPPED),
        }));
        renderComponent();
        await afterClickDropDownButton();
        await waitFor(async () =>
          userEvent.click(screen.getByRole('menuitem', { name: '重置 Offset' }))
        );
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      it('calls restartConnector when restart button clicked', async () => {
        const restartConnector = jest.fn();
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: restartConnector,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(
          screen.getByRole('menuitem', { name: '重启连接器' })
        );
        expect(restartConnector).toHaveBeenCalledWith(ConnectorAction.RESTART);
      });

      it('calls restartAllTasks', async () => {
        const restartAllTasks = jest.fn();
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: restartAllTasks,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(
          screen.getByRole('menuitem', { name: '重启所有任务' })
        );
        expect(restartAllTasks).toHaveBeenCalledWith(
          ConnectorAction.RESTART_ALL_TASKS
        );
      });

      it('calls restartFailedTasks', async () => {
        const restartFailedTasks = jest.fn();
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: restartFailedTasks,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(
          screen.getByRole('menuitem', { name: '重启失败的任务' })
        );
        expect(restartFailedTasks).toHaveBeenCalledWith(
          ConnectorAction.RESTART_FAILED_TASKS
        );
      });

      it('calls pauseConnector when pause button clicked', async () => {
        const pauseConnector = jest.fn();
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: pauseConnector,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(screen.getByRole('menuitem', { name: '暂停' }));
        expect(pauseConnector).toHaveBeenCalledWith(ConnectorAction.PAUSE);
      });

      it('calls stopConnector when stop button clicked', async () => {
        const stopConnector = jest.fn();
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: stopConnector,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(screen.getByRole('menuitem', { name: '停止' }));
        expect(stopConnector).toHaveBeenCalledWith(ConnectorAction.STOP);
      });

      it('calls resumeConnector when resume button clicked from PAUSED state', async () => {
        const resumeConnector = jest.fn();
        (useConnector as jest.Mock).mockImplementation(() => ({
          data: setConnectorStatus(connector, ConnectorState.PAUSED),
        }));
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: resumeConnector,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(screen.getByRole('menuitem', { name: '恢复' }));
        expect(resumeConnector).toHaveBeenCalledWith(ConnectorAction.RESUME);
      });

      it('calls resumeConnector when resume button clicked from STOPPED state', async () => {
        const resumeConnector = jest.fn();
        (useConnector as jest.Mock).mockImplementation(() => ({
          data: setConnectorStatus(connector, ConnectorState.STOPPED),
        }));
        (useUpdateConnectorState as jest.Mock).mockImplementation(() => ({
          mutateAsync: resumeConnector,
        }));
        renderComponent();
        await afterClickRestartButton();
        await userEvent.click(screen.getByRole('menuitem', { name: '恢复' }));
        expect(resumeConnector).toHaveBeenCalledWith(ConnectorAction.RESUME);
      });
    });
  });
});
