import { BrowserRouter, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ThemeProvider } from '@/design-system/ThemeProvider';
import { GreenMarketRuntimeProvider } from '@/platform-core/navigation-runtime-layer/hooks/useGreenMarketRuntime';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { AnalyticsRouteSync } from '@/app/AnalyticsRouteSync';
import { NavigationContainer } from '@/app/NavigationContainer';
import { RuntimeRouteSync } from '@/app/RuntimeRouteSync';
import { Screen } from '@/layout';
import { addBreadcrumb, screenFromPath } from '@/shared/telemetry/ErrorReporter';

function NavigationTelemetry() {
  const location = useLocation();

  useEffect(() => {
    addBreadcrumb({
      category: 'navigation',
      message: 'route_changed',
      level: 'info',
      data: { screen: screenFromPath(location.pathname), path: location.pathname },
    });
  }, [location.pathname]);

  return null;
}

/**
 * App Shell: ThemeProvider -> GreenMarketRuntimeProvider (real Platform
 * Core Runtime, IMP-003) -> ErrorBoundary -> Router.
 * Screen provides the token-driven base background/layout for the whole app.
 */
export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <GreenMarketRuntimeProvider>
          {/* React Router 7 updates the address inside startTransition by default. Our filters are
              controlled by the address, so a checkbox would jump back and the second of two quick
              choices would be lost. Keep the immediate updates of version 6. */}
          <BrowserRouter useTransitions={false}>
            <NavigationTelemetry />
            <RuntimeRouteSync />
            <AnalyticsRouteSync />
            <Screen>
              <NavigationContainer />
            </Screen>
          </BrowserRouter>
        </GreenMarketRuntimeProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
