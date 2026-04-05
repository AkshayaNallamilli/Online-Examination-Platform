'use strict';

module.exports = {
  devServer: (devServerConfig) => {
    const config = { ...devServerConfig };
    const onBeforeSetupMiddleware = config.onBeforeSetupMiddleware;
    const onAfterSetupMiddleware = config.onAfterSetupMiddleware;

    if (onBeforeSetupMiddleware || onAfterSetupMiddleware) {
      config.setupMiddlewares = (middlewares, devServer) => {
        if (typeof onBeforeSetupMiddleware === 'function') {
          onBeforeSetupMiddleware(devServer);
        }

        if (typeof onAfterSetupMiddleware === 'function') {
          onAfterSetupMiddleware(devServer);
        }

        return middlewares;
      };

      delete config.onBeforeSetupMiddleware;
      delete config.onAfterSetupMiddleware;
    }

    return config;
  },
};
