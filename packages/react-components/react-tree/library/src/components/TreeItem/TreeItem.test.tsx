import * as React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { TreeItem } from './TreeItem';
import { isConformant } from '../../testing/isConformant';
import { TreeItemProps } from './TreeItem.types';
import { treeItemClassNames } from './useTreeItemStyles.styles';
import { Tree } from '../../Tree';
import { treeItemLevelToken } from '../../utils/tokens';

describe('TreeItem', () => {
  isConformant<TreeItemProps>({
    Component: TreeItem,
    displayName: 'TreeItem',
    renderOptions: { wrapper: ({ children }) => <Tree>{children}</Tree> },
    getTargetElement(renderResult, attr) {
      return renderResult.container.querySelector(`.${treeItemClassNames.root}`) ?? renderResult.container;
    },
    disabledTests: ['component-has-static-classnames-object', 'consistent-callback-args'],
    testOptions: {
      'has-static-classnames': [
        {
          props: {
            expandIcon: 'Test Expand Icon',
            aside: 'test Aside',
          },
        },
      ],
    },
  });

  // TODO add more tests here, and create visual regression tests in /apps/vr-tests

  it('renders a default state', () => {
    const result = render(
      <Tree>
        <TreeItem value="1" itemType="leaf">
          Default TreeItem
        </TreeItem>
      </Tree>,
    );
    expect(result.container.firstChild).toMatchSnapshot();
  });
  it('should not update open state when the TreeItem is a leaf', () => {
    const handleOpenChange = jest.fn();
    const result = render(
      <Tree onOpenChange={handleOpenChange}>
        <TreeItem onOpenChange={handleOpenChange} itemType="leaf">
          Default TreeItem
        </TreeItem>
      </Tree>,
    );
    fireEvent.click(result.getByText('Default TreeItem'));
    expect(handleOpenChange).not.toHaveBeenCalled();
  });

  it('should apply level CSS variable via inline style for levels beyond 10', () => {
    // Create a deeply nested tree with 12 levels
    const DeepTree = () => {
      const createNestedTree = (level: number, maxLevel: number): React.ReactElement => {
        if (level > maxLevel) {
          return (
            <TreeItem data-testid={`tree-item-${level}`} itemType="leaf">
              Level {level}
            </TreeItem>
          );
        }
        return (
          <TreeItem data-testid={`tree-item-${level}`} itemType="branch" open>
            Level {level}
            <Tree>{createNestedTree(level + 1, maxLevel)}</Tree>
          </TreeItem>
        );
      };

      return <Tree>{createNestedTree(1, 12)}</Tree>;
    };

    const result = render(<DeepTree />);

    // Level 10 should NOT have inline style (uses pre-generated class)
    const level10Item = result.getByTestId('tree-item-10');
    expect(level10Item.style.getPropertyValue(treeItemLevelToken)).toBe('');

    // Level 11 should have inline style
    const level11Item = result.getByTestId('tree-item-11');
    expect(level11Item.style.getPropertyValue(treeItemLevelToken)).toBe('11');

    // Level 12 should have inline style
    const level12Item = result.getByTestId('tree-item-12');
    expect(level12Item.style.getPropertyValue(treeItemLevelToken)).toBe('12');
  });
});
