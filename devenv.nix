{ pkgs, lib, config, inputs, ... }:

{
  # https://devenv.sh/packages/
  packages = [
    pkgs.git
    (pkgs.callPackage ./nix/render-cli.nix {})
  ];

  # https://devenv.sh/languages/
  languages.javascript.enable = true;
  languages.javascript.bun.enable = true;
  languages.javascript.bun.install.enable = true;
  languages.typescript.enable = true;

  processes.web.exec = "bun start";

  enterShell = ''
    echo "Chinese Pinyin App Environment Loaded"
    bun --version
  '';
}
