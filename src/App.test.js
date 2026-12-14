import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';

it('renders without crashing', () => {
  const div = document.createElement('div');
  ReactDOM.render(<App />, div);
  ReactDOM.unmountComponentAtNode(div);
});

it('reorders shipping requests and updates their status through Dragula', () => {
  const root = document.createElement('div');
  document.body.appendChild(root);
  const originalElementFromPoint = document.elementFromPoint;
  document.elementFromPoint = jest.fn();

  const clickTab = name => root.querySelector('#' + name + '-tab').click();
  const cardIds = lane => Array.from(lane.children, card => card.dataset.id);
  const mouse = (target, type, y, buttons) => {
    target.dispatchEvent(new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientY: y,
      buttons,
    }));
  };
  const drag = (card, target, y) => {
    document.elementFromPoint.mockReturnValue(target);
    mouse(card, 'mousedown', 0, 1);
    mouse(document.documentElement, 'mousemove', 1, 1);
    mouse(document.documentElement, 'mousemove', y, 1);
    mouse(document.documentElement, 'mouseup', y, 0);
  };

  try {
    ReactDOM.render(<App />, root);
    clickTab('shipping-requests');
    expect(root.querySelectorAll('.Swimlane-column')).toHaveLength(3);
    const [backlog, inProgress, complete] = root.querySelectorAll('.Swimlane-dragColumn');
    expect(cardIds(backlog)).toHaveLength(20);
    expect(cardIds(inProgress)).toEqual([]);
    expect(cardIds(complete)).toEqual([]);
    expect(backlog.querySelectorAll('.Card-grey')).toHaveLength(20);

    const first = backlog.children[0];
    const second = backlog.children[1];
    drag(first, second, 10);
    expect(cardIds(backlog).slice(0, 3)).toEqual(['2', '1', '3']);
    drag(first, second, -10);
    expect(cardIds(backlog).slice(0, 3)).toEqual(['1', '2', '3']);

    drag(first, inProgress, 10);
    expect(cardIds(inProgress)).toEqual(['1']);
    expect(inProgress.firstElementChild.classList.contains('Card-blue')).toBe(true);
    drag(second, inProgress.firstElementChild, -10);
    expect(cardIds(inProgress)).toEqual(['2', '1']);
    drag(inProgress.firstElementChild, complete, 10);
    expect(cardIds(complete)).toEqual(['2']);
    expect(complete.firstElementChild.classList.contains('Card-green')).toBe(true);

    drag(complete.firstElementChild, document.body, 10);
    expect(cardIds(complete)).toEqual(['2']);
    clickTab('home');
    clickTab('shipping-requests');
    expect(cardIds(inProgress)).toEqual(['1']);
    expect(cardIds(complete)).toEqual(['2']);

    drag(complete.firstElementChild, backlog.firstElementChild, -10);
    expect(cardIds(complete)).toEqual([]);
    expect(cardIds(backlog).slice(0, 2)).toEqual(['2', '3']);
    expect(backlog.firstElementChild.classList.contains('Card-grey')).toBe(true);
  } finally {
    ReactDOM.unmountComponentAtNode(root);
    root.remove();
    document.elementFromPoint = originalElementFromPoint;
  }
});
