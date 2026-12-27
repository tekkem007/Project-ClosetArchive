module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|immer|redux|redux-thunk|reselect|@reduxjs)/)',
  ],
};
