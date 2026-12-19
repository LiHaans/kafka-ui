import React from 'react';
import { render, WithRoute } from 'lib/testHelpers';
import { screen, within } from '@testing-library/react';
import { CleanUpPolicy, TopicsResponse } from 'generated-sources';
import { externalTopicPayload, topicsPayload } from 'lib/fixtures/topics';
import ClusterContext from 'components/contexts/ClusterContext';
import userEvent from '@testing-library/user-event';
import {
  useClearTopicMessages,
  useDeleteTopic,
  useRecreateTopic,
  useTopics,
} from 'lib/hooks/api/topics';
import TopicTable from 'components/Topics/List/TopicTable';
import { clusterTopicsPath } from 'lib/paths';

const clusterName = 'test-cluster';

const getButtonByName = (name: string) => screen.getByRole('button', { name });

jest.mock('lib/hooks/api/topics', () => ({
  ...jest.requireActual('lib/hooks/api/topics'),
  useDeleteTopic: jest.fn(),
  useRecreateTopic: jest.fn(),
  useTopics: jest.fn(),
  useClearTopicMessages: jest.fn(),
}));

const deleteTopicMock = jest.fn();
const recreateTopicMock = jest.fn();
const clearTopicMessages = jest.fn();

describe('TopicTable Components', () => {
  beforeEach(() => {
    (useDeleteTopic as jest.Mock).mockImplementation(() => ({
      mutateAsync: deleteTopicMock,
    }));
    (useClearTopicMessages as jest.Mock).mockImplementation(() => ({
      mutateAsync: clearTopicMessages,
    }));
    (useRecreateTopic as jest.Mock).mockImplementation(() => ({
      mutateAsync: recreateTopicMock,
    }));
  });

  const renderComponent = (
    currentData: TopicsResponse | undefined = undefined,
    isReadOnly = false,
    isTopicDeletionAllowed = true
  ) => {
    (useTopics as jest.Mock).mockImplementation(() => ({
      data: currentData,
    }));

    return render(
      <ClusterContext.Provider
        value={{
          isReadOnly,
          hasKafkaConnectConfigured: true,
          hasSchemaRegistryConfigured: true,
          isTopicDeletionAllowed,
          ftsEnabled: false,
          ftsDefaultEnabled: false,
        }}
      >
        <WithRoute path={clusterTopicsPath()}>
          <TopicTable params={{ search: '', clusterName: '' }} />
        </WithRoute>
      </ClusterContext.Provider>,
      {
        initialEntries: [clusterTopicsPath(clusterName)],
      }
    );
  };

  describe('without data', () => {
    it('renders empty table when payload is undefined', () => {
      renderComponent();
      expect(
        screen.getByRole('row', { name: '暂无 Topic' })
      ).toBeInTheDocument();
    });

    it('renders empty table when payload is empty', () => {
      renderComponent({ topics: [] });
      expect(
        screen.getByRole('row', { name: '暂无 Topic' })
      ).toBeInTheDocument();
    });
  });
  describe('with topics', () => {
    it('renders correct rows', () => {
      renderComponent({ topics: topicsPayload, pageCount: 1 });
      expect(
        screen.getByRole('link', { name: '__internal.topic' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('row', { name: '__internal.topic 1 0 1 0 0 字节' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'external.topic' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('row', { name: 'external.topic 1 0 1 0 1 KB' })
      ).toBeInTheDocument();

      expect(screen.getAllByRole('checkbox').length).toEqual(3);
    });
    describe('Selectable rows', () => {
      it('renders selectable rows', () => {
        renderComponent({ topics: topicsPayload, pageCount: 1 });
        expect(screen.getAllByRole('checkbox').length).toEqual(3);
        // Disable checkbox for internal topic
        expect(screen.getAllByRole('checkbox')[1]).toBeDisabled();
        // Disable checkbox for external topic
        expect(screen.getAllByRole('checkbox')[2]).toBeEnabled();
      });
      it('does not render selectable rows for read-only cluster', () => {
        renderComponent({ topics: topicsPayload, pageCount: 1 }, true);
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
      });
      describe('Batch actions bar', () => {
        beforeEach(() => {
          const payload = {
            topics: [
              externalTopicPayload,
              { ...externalTopicPayload, name: 'test-topic' },
            ],
            totalPages: 1,
          };
          renderComponent(payload);
          expect(screen.getAllByRole('checkbox').length).toEqual(3);
          expect(screen.getAllByRole('checkbox')[1]).toBeEnabled();
          expect(screen.getAllByRole('checkbox')[2]).toBeEnabled();
        });
        describe('when only one topic is selected', () => {
          beforeEach(async () => {
            await userEvent.click(screen.getAllByRole('checkbox')[1]);
          });
          it('renders batch actions bar', () => {
            expect(getButtonByName('删除所选 Topic')).toBeEnabled();
            expect(getButtonByName('复制所选 Topic')).toBeEnabled();
            expect(getButtonByName('清空所选 Topic 的消息')).toBeEnabled();
          });
        });
        describe('when more then one topics are selected', () => {
          beforeEach(async () => {
            await userEvent.click(screen.getAllByRole('checkbox')[1]);
            await userEvent.click(screen.getAllByRole('checkbox')[2]);
          });
          it('renders batch actions bar', () => {
            expect(getButtonByName('删除所选 Topic')).toBeEnabled();
            expect(getButtonByName('复制所选 Topic')).toBeDisabled();
            expect(getButtonByName('清空所选 Topic 的消息')).toBeEnabled();
          });
          it('handels delete button click', async () => {
            const button = getButtonByName('删除所选 Topic');
            await userEvent.click(button);
            expect(
              screen.getByText('确认删除所选 Topic 及其全部消息？')
            ).toBeInTheDocument();
            const confirmBtn = getButtonByName('确认');
            expect(confirmBtn).toBeInTheDocument();
            expect(deleteTopicMock).not.toHaveBeenCalled();
            await userEvent.click(confirmBtn);
            expect(deleteTopicMock).toHaveBeenCalledTimes(2);
            expect(screen.getAllByRole('checkbox')[1]).not.toBeChecked();
            expect(screen.getAllByRole('checkbox')[2]).not.toBeChecked();
          });
          it('handels purge messages button click', async () => {
            const button = getButtonByName('清空所选 Topic 的消息');
            await userEvent.click(button);
            expect(
              screen.getByText('确认清空所选 Topic 的全部消息？')
            ).toBeInTheDocument();
            const confirmBtn = getButtonByName('确认');
            expect(confirmBtn).toBeInTheDocument();
            expect(clearTopicMessages).not.toHaveBeenCalled();
            await userEvent.click(confirmBtn);
            expect(clearTopicMessages).toHaveBeenCalledTimes(2);
            expect(screen.getAllByRole('checkbox')[1]).not.toBeChecked();
            expect(screen.getAllByRole('checkbox')[2]).not.toBeChecked();
          });
        });
      });
    });
    describe('Action buttons', () => {
      const expectDropdownExists = async () => {
        const btn = screen.getByRole('button', {
          name: '切换下拉菜单',
        });
        expect(btn).toBeEnabled();
        await userEvent.click(btn);
        expect(screen.getByRole('menu')).toBeInTheDocument();
      };
      it('renders disable action buttons for read-only cluster', () => {
        renderComponent({ topics: topicsPayload, pageCount: 1 }, true);
        const btns = screen.getAllByRole('button', { name: '切换下拉菜单' });
        expect(btns[0]).toBeDisabled();
        expect(btns[1]).toBeDisabled();
      });
      it('renders action buttons', async () => {
        await renderComponent({ topics: topicsPayload, pageCount: 1 });
        expect(
          screen.getAllByRole('button', { name: '切换下拉菜单' }).length
        ).toEqual(2);
        // Internal topic action buttons are disabled
        const internalTopicRow = screen.getByRole('row', {
          name: '__internal.topic 1 0 1 0 0 字节',
        });
        expect(internalTopicRow).toBeInTheDocument();
        expect(
          within(internalTopicRow).getByRole('button', {
            name: '切换下拉菜单',
          })
        ).toBeDisabled();
        // External topic action buttons are enabled
        const externalTopicRow = screen.getByRole('row', {
          name: 'external.topic 1 0 1 0 1 KB',
        });
        expect(externalTopicRow).toBeInTheDocument();
        const extBtn = within(externalTopicRow).getByRole('button', {
          name: '切换下拉菜单',
        });
        expect(extBtn).toBeEnabled();
        await userEvent.click(extBtn);
        expect(screen.getByRole('menu')).toBeInTheDocument();
      });
      describe('and clear messages action', () => {
        it('is visible for topic with CleanUpPolicy.DELETE', async () => {
          renderComponent({
            topics: [
              {
                ...topicsPayload[1],
                cleanUpPolicy: CleanUpPolicy.DELETE,
              },
            ],
          });
          await expectDropdownExists();
          const actionBtn = screen.getAllByRole('menuitem');
          expect(actionBtn[0]).toHaveTextContent('清空消息');
          expect(actionBtn[0]).not.toHaveAttribute('aria-disabled');
        });
        it('is disabled for topic without CleanUpPolicy.DELETE', async () => {
          renderComponent({
            topics: [
              {
                ...topicsPayload[1],
                cleanUpPolicy: CleanUpPolicy.COMPACT,
              },
            ],
          });
          await expectDropdownExists();
          const actionBtn = screen.getAllByRole('menuitem');
          expect(actionBtn[0]).toHaveTextContent('清空消息');
          expect(actionBtn[0]).toHaveAttribute('aria-disabled');
        });
        it('works as expected', async () => {
          renderComponent({
            topics: [
              {
                ...topicsPayload[1],
                cleanUpPolicy: CleanUpPolicy.DELETE,
              },
            ],
          });
          await expectDropdownExists();
          await userEvent.click(screen.getByText('清空消息'));
          expect(
            screen.getByText('确认清空此 Topic 的消息？此操作无法撤销。')
          ).toBeInTheDocument();
          await userEvent.click(screen.getByRole('button', { name: '确认' }));
          expect(clearTopicMessages).toHaveBeenCalled();
        });
      });

      describe('and remove topic action', () => {
        it('is visible only when topic deletion allowed for cluster', async () => {
          renderComponent({ topics: [topicsPayload[1]] });
          await expectDropdownExists();
          const actionBtn = screen.getAllByRole('menuitem');
          expect(actionBtn[2]).toHaveTextContent('删除 Topic');
          expect(actionBtn[2]).not.toHaveAttribute('aria-disabled');
        });
        it('is disabled when topic deletion is not allowed for cluster', async () => {
          renderComponent({ topics: [topicsPayload[1]] }, false, false);
          await expectDropdownExists();
          const actionBtn = screen.getAllByRole('menuitem');
          expect(actionBtn[2]).toHaveTextContent('删除 Topic');
          expect(actionBtn[2]).toHaveAttribute('aria-disabled');
        });
        it('works as expected', async () => {
          renderComponent({ topics: [topicsPayload[1]] });
          await expectDropdownExists();
          await userEvent.click(screen.getByText('删除 Topic'));
          expect(screen.getByText('确认操作')).toBeInTheDocument();
          await userEvent.click(screen.getByRole('button', { name: '确认' }));
          expect(deleteTopicMock).toHaveBeenCalled();
        });
      });
      describe('and recreate topic action', () => {
        it('works as expected', async () => {
          renderComponent({ topics: [topicsPayload[1]] });
          await expectDropdownExists();
          await userEvent.click(screen.getByText('重建 Topic'));
          expect(screen.getByText('确认操作')).toBeInTheDocument();
          await userEvent.click(screen.getByRole('button', { name: '确认' }));
          expect(recreateTopicMock).toHaveBeenCalled();
        });
      });
    });
  });
});
