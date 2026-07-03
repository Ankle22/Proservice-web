import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getBottomTabs, isBottomTabActive } from '../constants/appNavigation';
import { useRequestLogout } from '../context/LogoutContext';

export default function BottomTabBar({ session }) {
  const { pathname } = useLocation();
  const requestLogout = useRequestLogout();
  const tabs = getBottomTabs(session);

  if (!tabs.length) return null;

  return (
    <nav className="bottom-tab-bar" aria-label="Navigation principale">
      <div className="bottom-tab-bar__glass glass-surface">
        <ul className="bottom-tab-bar__list">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            if (tab.action === 'logout') {
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    className="bottom-tab-bar__item bottom-tab-bar__item--logout"
                    onClick={requestLogout}
                  >
                    <span className="bottom-tab-bar__icon" aria-hidden>
                      <Icon size={22} strokeWidth={1.75} />
                    </span>
                    <span className="bottom-tab-bar__label">{tab.label}</span>
                  </button>
                </li>
              );
            }

            const active = isBottomTabActive(pathname, tab);

            return (
              <li key={tab.id}>
                <Link
                  to={tab.to}
                  className={`bottom-tab-bar__item${active ? ' bottom-tab-bar__item--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="bottom-tab-bar__icon" aria-hidden>
                    <Icon size={22} strokeWidth={active ? 2.25 : 1.75} />
                  </span>
                  <span className="bottom-tab-bar__label">{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
