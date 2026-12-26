const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const isProduction = process.env.NODE_ENV === 'production';
const styleLoader = isProduction ? MiniCssExtractPlugin.loader : 'style-loader';
const resolvePath = (relativePath) => path.resolve(__dirname, relativePath);

module.exports = {
  entry: resolvePath('src/main.tsx'),
  output: {
    path: resolvePath('dist'),
    publicPath: '/',
    filename: isProduction ? 'assets/js/[name].[contenthash:8].js' : 'assets/js/[name].js',
    chunkFilename: isProduction
      ? 'assets/js/[name].[contenthash:8].chunk.js'
      : 'assets/js/[name].chunk.js',
    assetModuleFilename: 'assets/media/[name].[contenthash:8][ext]',
    clean: true,
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    alias: {
      '@': resolvePath('src'),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
          },
        },
      },
      {
        test: /\.css$/,
        oneOf: [
          {
            test: /\.module\.css$/,
            use: [
              styleLoader,
              {
                loader: 'css-loader',
                options: {
                  modules: {
                    namedExport: false,
                    localIdentName: isProduction
                      ? '[hash:base64:6]'
                      : '[name]__[local]--[hash:base64:5]',
                  },
                },
              },
            ],
          },
          {
            use: [styleLoader, 'css-loader'],
          },
        ],
      },
      {
        test: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
        type: 'asset',
        parser: {
          dataUrlCondition: {
            maxSize: 4096,
          },
        },
      },
      {
        test: /\.(woff2?|eot|ttf|otf)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/fonts/[name].[contenthash:8][ext]',
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: resolvePath('public/index.html'),
      favicon: resolvePath('public/favicon.svg'),
      minify: isProduction,
    }),
  ],
};
