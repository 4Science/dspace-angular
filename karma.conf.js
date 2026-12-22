// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage-istanbul-reporter'),
      require('@angular-devkit/build-angular/plugins/karma'),
      require('karma-mocha-reporter'),
    ],
    client: {
      clearContext: false, // leave Jasmine Spec Runner output visible in browser
      captureConsole: false,
      jasmine: {
        failSpecWithNoExpectations: true
      }
    },
    coverageIstanbulReporter: {
      dir: require('path').join(__dirname, './coverage/dspace-angular'),
      reports: ['html', 'lcovonly', 'text-summary'],
      fixWebpackSourcePaths: true
    },
    reporters: ['mocha', 'kjhtml', 'coverage-istanbul'],
    mochaReporter: {
      ignoreSkipped: true,
      output: 'autowatch'
    },
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['Chrome'],
    customLaunchers: {
      // For CI containers (npm run test:headless:ci). Chrome's sandbox needs user/PID namespaces, which the
      // Bitbucket runner's container does not allow ("Failed to move to new namespace ... Operation not permitted").
      // The tests run trusted code only, so running without the sandbox is acceptable there.
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
      },
    },
    singleRun: false,
    restartOnFileChange: true
  });
};
