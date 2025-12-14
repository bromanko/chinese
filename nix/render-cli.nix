{ pkgs, lib, ... }:

let
  version = "2.6.1";
  arch = if pkgs.stdenv.isAarch64 then "arm64" else "amd64";
  sha256 = if pkgs.stdenv.isAarch64 then
    "sha256-4VvuzPtJVAiERbtnLYmC7Pyy4qybz6sHswTGO+cPqiM="
  else
    "sha256-jaNbBoQprjJlUAVhpG2CE9WkbuqJ2WFChPSBESAg2TY=";
in
pkgs.stdenv.mkDerivation {
  pname = "render-cli";
  inherit version;

  src = pkgs.fetchzip {
    url = "https://github.com/render-oss/cli/releases/download/v${version}/cli_${version}_linux_${arch}.zip";
    inherit sha256;
    stripRoot = false;
  };

  installPhase = ''
    mkdir -p $out/bin
    cp cli_v${version} $out/bin/render
    chmod +x $out/bin/render
  '';

  meta = with lib; {
    description = "Official Render CLI";
    homepage = "https://github.com/render-oss/cli";
    license = licenses.asl20;
    platforms = platforms.linux;
  };
}
