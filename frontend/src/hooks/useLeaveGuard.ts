import { useRef } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';

/**
 * 저장하지 않은 글이 있을 때 화면을 떠나지 못하게 막는다. 표현 패널을 여닫는 것처럼 같은 화면에
 * 남는 이동은 막지 않는다.
 * 막히면 blocker.state가 'blocked'가 되고, 물어보는 창은 부르는 쪽에서 띄운다.
 */
export const useLeaveGuard = (hasChanges: boolean) => {
  // 저장이 끝나면 곧바로 이동한다. state로 두면 이동할 때까지 바뀐 값이 닿지 않는다.
  const canLeaveRef = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges &&
      !canLeaveRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  // 탭을 닫거나 새로고침할 때는 브라우저가 묻는다.
  useBeforeUnload((event) => {
    if (hasChanges) event.preventDefault();
  });

  const allowLeave = () => {
    canLeaveRef.current = true;
  };

  return { blocker, allowLeave };
};
