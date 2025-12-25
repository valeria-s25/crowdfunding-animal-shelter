// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Crowdfunding.sol";

contract DeployCrowdfunding is Script {
    function run() external {
        vm.startBroadcast();

        new Crowdfunding(
            "Donation to an animal shelter",
            "Let's help together",
            2.17 ether
        );

        vm.stopBroadcast();
    }
}
